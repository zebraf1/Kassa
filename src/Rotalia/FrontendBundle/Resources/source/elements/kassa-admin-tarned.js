import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-combo-box.js';
import './kassa-confirm-button.js';
import './kassa-table.js';
import './kassa-material.js';
import './kassa-date-picker.js';
import './kassa-admin-tarned-dialog.js';
import './kassa-admin-tarned-rows.js';
import './kassa-table-footer.js';

Polymer({
    _template: html`
        <style include="kassa-combo-box-styles"></style>
        <style>
            kassa-material {
                margin-bottom: 1em;
            }
        </style>

        <div hidden$="[[dialogOpen]]">
            <kassa-material direction="horizontal">
                <kassa-date-picker start-date="{{_startDate}}" end-date="{{_endDate}}"></kassa-date-picker>
            </kassa-material>

            <kassa-table items="[[deliveries]]" add-func="doDeliveryPost"
                         dialog="[[dialog]]" scroll-target="[[scrollTarget]]" convent-id="[[conventId]]" row-details-name="kassa-admin-tarned">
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
                    <template class="header">Kust</template>
                    <template>
                        <span>[[_mapInventoryType(item.source)]]</span>
                    </template>
                </vaadin-grid-column>
                <vaadin-grid-column>
                    <template class="header">Kuhu</template>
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
                <vaadin-grid-column  flex-grow="0" width="150px">
                    <template class="header">Aeg</template>
                    <template>
                        <span>[[item.createdAt]]</span>
                    </template>
                </vaadin-grid-column>
            </kassa-table>
            
            <kassa-table-footer id="footer" offset="{{_offset}}"></kassa-table-footer>
        </div>

        <kassa-admin-tarned-dialog id="deliveriesDialog" opened="{{dialogOpen}}">
            <kassa-material direction="horizontal">
                <paper-button dialog-dismiss raised disabled="[[_isRequestLoading]]" style="margin-left: auto">Sulge</paper-button>
                <kassa-confirm-button style="margin-right: 16px" confirmed="{{_isRequestLoading}}"
                                      disabled="[[_isNotSaveable(source, target, cash, chosenProducts.length)]]">Salvesta</kassa-confirm-button>
            </kassa-material>

            <kassa-material direction="vertical">
                <div style="display: flex; flex-flow: row nowrap; align-items: flex-end">
                    <vaadin-combo-box-light data-field="source" disabled="[[_isRequestLoading]]" value="{{source}}"
                                            item-value-path="value" item-label-path="label"
                                            items="[[locations]]" style="flex: 1 1 50%">
                        <paper-input label="Kust" disabled="[[_isRequestLoading]]">
                            <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                            <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
                        </paper-input>
                    </vaadin-combo-box-light>
                    <vaadin-combo-box-light data-field="target" disabled="[[_isRequestLoading]]" value="{{target}}"
                                            item-value-path="value" item-label-path="label"
                                            items="[[locations]]" style="flex: 1 1 50%; margin-left: 0.8em">
                        <paper-input label="Kuhu" disabled="[[_isRequestLoading]]">
                            <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                            <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
                        </paper-input>
                    </vaadin-combo-box-light>
                </div>

                <paper-input data-field="cash" label="Sularaha (€)" type="number" step="0.1" disabled="[[_isRequestLoading]]" value="{{cash}}"></paper-input>
            </kassa-material>

            <kassa-admin-tarned-rows data-field="reportRows" products="[[products]]" disabled="[[_isRequestLoading]]"
                                     value="{{chosenProducts}}" price-description="[[_computePriceDescription(source, target)]]"></kassa-admin-tarned-rows>

        </kassa-admin-tarned-dialog>
    `,
    is: "kassa-admin-tarned",
    properties: {
        conventId: {
            type: Number
        },
        products: {
            type: Array,
            value: []
        },
        deliveries: {
            type: Array
        },
        singleDelivery: {
            type: Object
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
        _memberNameFilter: {
            type: String
        },
        _offset: {
            type: Number
        },
        locations: {
            type: Array,
            value: function () {
                return [
                    {label: 'Universum', value: '__null__'},
                    {label: 'Ladu', value: 'warehouse'},
                    {label: 'Kassa', value: 'storage'}]
            }
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    observers: [
        'loadProducts(conventId)',
        'loadDeliveriesDelayed(_memberNameFilter)',
        'loadDeliveries(conventId, _startDate, _endDate, _offset)'
    ],
    ready: function () {
        this.set('dialog', this.$.deliveriesDialog);
    },
    setUp: function () {
        this.loadProducts();
        this.loadDeliveries();
        this.fire('kassa-page-ready', {page: this});
    },
    cleanUp: function() {
        this.set('_memberNameFilter', '');
    },
    loadProducts: function () {
        this.fire('kassa-backend-action', {
            action: 'doProductsGet',
            isActive: true,
            conventId: this.conventId,
            resourceType: 'LIMITED'
        });
    },
    loadDeliveriesDelayed: function () {
        this.debounce('loadDeliveries', this.loadDeliveries.bind(this), 200);
    },
    loadDeliveries: function () {
        if (this.pageActive) {
            const limit = 15;
            this.set('deliveries', []);
            this.$.footer.hide();
            this.fire('kassa-backend-action', {
                action: 'doReportsGet', conventId: this.conventId,
                reportType: 'UPDATE', memberName: this._memberNameFilter,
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
            storage: 'Kassa',
            warehouse: 'Ladu'
        };

        return map[target];
    },
    _isNotSaveable: function (source, target, cash, productsLength) {
        if (source === '' && target === '') {
            return true;
        }

        if (cash === undefined) {
            return true;
        }

        return (cash === '' || (parseInt(cash) === 0)) && (productsLength === 0);
    },
    _isNotEditable: function (source, target) {
        if (source === '' || target === '') {
            return true;
        }

        return false;
    },
    _computePriceDescription: function(source, target) {
        if (source === '__null__' && (target === 'storage' || target === 'warehouse')) {
            return 'Sisseostu hind'
        }

        if (target === '__null__' && (source === 'storage' || source === 'warehouse')) {
            return 'Väljamüügi hind'
        }

        return null;
    }
})
