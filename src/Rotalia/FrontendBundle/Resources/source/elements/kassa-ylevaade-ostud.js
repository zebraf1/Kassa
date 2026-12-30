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

        <kassa-table items="[[purchases]]" scroll-target="[[scrollTarget]]">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <paper-input label="Ostja" value="{{_createdByNameFilter}}" slot="filter" no-label-float></paper-input>
                </template>
                <template>
                    <span>[[item.createdBy]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="1">
                <template class="header">
                    <paper-input label="Tasuja" value="{{_memberNameFilter}}" slot="filter" no-label-float></paper-input>
                </template>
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
            <vaadin-grid-column>
                <template class="header">Toode</template>
                <template>
                    <span>[[item.product.name]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Kogus</span></template>
                <template>
                    <span style="text-align: right;">[[item.count]] &times; [[formatAmount(item.product.amount, item.product.amountType)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Summa</span></template>
                <template>
                    <span style="text-align: right;">[[_computePrice(item.count, item.price)]]</span>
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
    is: "kassa-ylevaade-ostud",
    properties: {
        memberId: {
            type: Number
        },
        purchases: {
            type: Array
        },
        _startDate: {
            type: String
        },
        _endDate: {
            type: String
        },
        _createdByNameFilter: {
            type: String
        },
        _memberNameFilter: {
            type: String
        },
        _offset: {
            type: Number
        }
    },
    behaviors: [KassaBehavior, PageBehavior],
    observers: [
        'loadPurchasesDelayed(_createdByNameFilter, _memberNameFilter)',
        'loadPurchases(_startDate, _endDate, _offset)'
    ],
    setUp: function () {
        this.loadPurchases();
        this.fire('kassa-page-ready', {page: this})
    },
    cleanUp: function() {
        this.set('_memberNameFilter', '');
        this.set('_createdByNameFilter', '');
    },
    loadPurchasesDelayed: function () {
        this.debounce('loadPurchases', this.loadPurchases.bind(this), 200);
    },
    loadPurchases: function () {
        if (this.pageActive) {
            const limit = 15;
            this.set('purchases', []);
            this.$.footer.hide();
            this.fire('kassa-backend-action', {
                action: 'doPurchasesGet',
                memberId: this.memberId,
                dateFrom: this._startDate, dateUntil: this._endDate,
                memberName: this._memberNameFilter, createdByName: this._createdByNameFilter,
                limit: limit, offset: this._offset,
                onSuccess: function (headers) {
                    this.$.footer.show(headers['Content-Range'], limit);
                }.bind(this)
            });
        }
    },
    _computePrice: function (count, price) {
        // Üksiku toote hind
        return this.eur2str(count * price);
    }
})
