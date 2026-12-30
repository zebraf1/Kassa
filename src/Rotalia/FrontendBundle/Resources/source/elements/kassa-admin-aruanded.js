import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-table.js';
import './kassa-material.js';
import './kassa-date-picker.js';
import './kassa-table-footer.js';

Polymer({
    _template: html`
        <style>
            kassa-material {
                margin-bottom: 1em;
            }
        </style>

        <kassa-material direction="horizontal">
            <kassa-date-picker start-date="{{_startDate}}" end-date="{{_endDate}}"></kassa-date-picker>
        </kassa-material>

        <kassa-table items="[[reports]]" scroll-target="[[scrollTarget]]"  row-details-name="kassa-admin-aruanded"
                     convent-id="[[conventId]]">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <paper-input label="Koostaja" value="{{_memberNameFilter}}" slot="filter" no-label-float></paper-input>
                </template>
                <template>
                    <span>[[item.member]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column>
                <template class="header">Tüüp</template>
                <template>
                    <span>[[_mapInventoryType(item.target)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Sularaha</span></template>
                <template>
                    <span style="text-align: right;">[[eur2str(item.cash)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Puudujääk</span></template>
                <template>
                    <span style="text-align: right;">[[eur2str(item.deficit)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column  flex-grow="0" width="150px">
                <template class="header">Aeg</template>
                <template>
                    <span>[[item.createdAt]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>

        <kassa-table-footer id="footer" offset="{{_offset}}"></kassa-table-footer>
    `,
    is: "kassa-admin-aruanded",
    properties: {
        conventId: {
            type: Number
        },
        reports: {
            type: Array
        },
        _startDate: {
            type: String
        },
        _endDate: {
            type: String
        },
        _memberNameFilter: {
            type: String
        },
        _offset: {
            type: Number
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    observers: [
        'loadReportsDelayed(_memberNameFilter)',
        'loadReports(conventId, _startDate, _endDate, _offset)'
    ],
    setUp: function () {
        this.loadReports();
        this.fire('kassa-page-ready', {page: this});
    },
    cleanUp: function() {
        this.set('_memberNameFilter', '');
    },
    loadReportsDelayed: function () {
        this.debounce('loadReports', this.loadReports.bind(this), 200);
    },
    loadReports: function () {
        if (this.pageActive) {
            const limit = 15;
            this.set('reports', []);
            this.$.footer.hide();
            this.fire('kassa-backend-action', {
                action: 'doReportsGet', conventId: this.conventId,
                reportType: 'VERIFICATION', memberName: this._memberNameFilter,
                dateFrom: this._startDate, dateUntil: this._endDate,
                limit: limit, offset: this._offset,
                onSuccess: function (headers) {
                    this.$.footer.show(headers['Content-Range'], limit);
                }.bind(this)
            });
        }
    },
    _mapInventoryType: function (target) {
        const map = {
            storage: 'Valvearuanne',
            warehouse: 'Lao inventuur'
        };

        return map[target];
    }
})
