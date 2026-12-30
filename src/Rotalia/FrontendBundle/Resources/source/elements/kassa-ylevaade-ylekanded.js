import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-confirm-button.js';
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

        <kassa-table items="[[transfers]]" scroll-target="[[scrollTarget]]" row-details-name="kassa-ylekanded">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>1
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">Nimi</template>
                <template>
                    <span>[[item.member]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header">Konvent</template>
                <template>
                    <span>[[item.convent]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Summa</span></template>
                <template>
                    <span style="text-align: right;">[[eur2str(item.sum)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header">Lisaja</template>
                <template>
                    <span>[[item.createdBy]]</span>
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
    is: "kassa-ylevaade-ylekanded",
    properties: {
        memberId: {
            type: Number
        },
        transfers: {
            type: Array
        },
        dialog: {
            type: Node
        },
        _startDate: {
            type: String
        },
        _endDate: {
            type: String
        },
        _offset: {
            type: Number
        }
    },
    behaviors: [KassaBehavior, PageBehavior],
    observers: [
        'loadTransfers(_startDate, _endDate, _offset)'
    ],
    setUp: function () {
        this.loadTransfers();
        this.fire('kassa-page-ready', {page: this});
    },
    loadTransfers: function () {
        if (this.pageActive) {
            const limit = 15;
            this.set('transfers', []);
            this.$.footer.hide();
            this.fire('kassa-backend-action', {
                action: 'doTransfersGet',
                memberId: this.memberId,
                dateFrom: this._startDate, dateUntil: this._endDate,
                limit: limit, offset: this._offset,
                onSuccess: function (headers) {
                    this.$.footer.show(headers['Content-Range'], limit);
                }.bind(this)
            });
        }
    }
})
