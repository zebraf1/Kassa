import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-dialog/paper-dialog.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-input/paper-textarea.js';
import './kassa-confirm-button.js';
import './kassa-table.js';
import './kassa-material.js';
import './kassa-date-picker.js';
import './kassa-member-picker.js';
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

        <kassa-table items="[[transfers]]" add-func="doTransfersPost"
                     dialog="[[dialog]]" scroll-target="[[scrollTarget]]" convent-id="[[conventId]]" row-details-name="kassa-ylekanded">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <paper-input label="Nimi" value="{{_memberNameFilter}}" slot="filter" no-label-float></paper-input>
                </template>
                <template>
                    <span>[[item.member]]</span>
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

        <paper-dialog id="transfersDialog" modal style="max-width: 350px">
            <kassa-material direction="vertical">
                <kassa-member-picker data-field="memberId" label="Kasutaja"></kassa-member-picker>
                <paper-input data-field="sum" label="Summa (€)" type="number" step="0.1"></paper-input>
                <paper-textarea data-field="comment" label="Kommentaar" style="width:100%;"></paper-textarea>

            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised disabled="[[_isRequestLoading]]">Sulge</paper-button>
                <kassa-confirm-button style="margin-right: 16px" confirmed="{{_isRequestLoading}}">Salvesta</kassa-confirm-button>
            </div>
        </paper-dialog>
    `,
    is: "kassa-admin-ylekanded",
    properties: {
        conventId: {
            type: Number
        },
        transfers: {
            type: Array
        },
        dialog: {
            type: Node
        },
        _memberNameFilter: {
            type: String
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
    behaviors: [PageBehavior, KassaBehavior],
    observers: [
        'loadTransfers(conventId, _startDate, _endDate, _offset)',
        'loadTransfersDelayed(_memberNameFilter)'
    ],
    ready: function () {
        this.set('dialog', this.$.transfersDialog);
    },
    setUp: function () {
        this.loadTransfers();
        this.fire('kassa-page-ready', {page: this});
    },
    loadTransfersDelayed: function () {
        this.debounce('loadTransfers', this.loadTransfers.bind(this), 200);
    },
    loadTransfers: function () {
        if (this.pageActive) {
            const limit = 15;
            this.set('transfers', []);
            this.$.footer.hide();
            this.fire('kassa-backend-action', {
                action: 'doTransfersGet',
                conventId: this.conventId, memberName: this._memberNameFilter,
                dateFrom: this._startDate, dateUntil: this._endDate,
                limit: limit, offset: this._offset,
                onSuccess: function (headers) {
                    this.$.footer.show(headers['Content-Range'], limit);
                }.bind(this)
            });
        }
    }
})
