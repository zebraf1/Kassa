import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-dialog/paper-dialog.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-button/paper-button.js';
import '@polymer/paper-toggle-button/paper-toggle-button.js';
import '@polymer/paper-material/paper-material.js';
import './kassa-combo-box.js';
import './kassa-confirm-button.js';
import './kassa-table.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style include="kassa-combo-box-styles"></style>
        <style>
            kassa-material {
                margin-bottom: 1em;
            }
        </style>

        <kassa-material direction="horizontal">
            <paper-toggle-button checked="{{isActive}}">Aktiivsed tooted</paper-toggle-button>
            <paper-button on-click="_confirmResetSeq" raised style="margin-left: auto; background: #d32f2f; color: white;">
                Lähtesta järjekord
            </paper-button>
        </kassa-material>

        <paper-dialog id="resetSeqDialog" modal style="max-width: 400px">
            <kassa-material direction="vertical">
                <h3 style="margin-top: 0">Hoiatus</h3>
                <p>Kõikide toodete järjekord seatakse väärtusele 99. Kas oled kindel?</p>
            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised>Tühista</paper-button>
                <paper-button on-click="_resetSeq" raised style="background: #d32f2f; color: white;">Lähtesta</paper-button>
            </div>
        </paper-dialog>

        <kassa-table items="[[_mapIdsToValues(products.*, productGroups)]]" edit-func="doProductsPatch" add-func="doProductsPost" dialog="[[dialog]]"
                     convent-id="[[conventId]]" scroll-target="[[scrollTarget]]" row-details-name="kassa-admin-tooted">
            <vaadin-grid-column flex-grow="0" width="3em">
                <template class="header"><span style="text-align: right;">Id</span></template>
                <template>
                    <span style="text-align: right;">[[item.id]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="10">
                <template class="header">
                    <vaadin-grid-filter path="name" value="{{_nameFilter}}">
                        <paper-input label="Toode" value="{{_nameFilter}}" slot="filter" no-label-float></paper-input>
                    </vaadin-grid-filter>
                </template>
                <template>
                    <span>[[item.name]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Suurus</span></template>
                <template>
                    <span style="text-align: right;">[[formatAmount(item.amount, item.amountType)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header">Grupp</template>
                <template>
                    <span>[[item.productGroupName]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0">
                <template class="header"><span style="text-align: right;">Hind</span></template>
                <template>
                    <span style="text-align: right;">[[eur2str(item.price)]]</span>
                </template>
            </vaadin-grid-column>
            <vaadin-grid-column flex-grow="0" width="5em">
                <template class="header"><span style="text-align: right;">Järjekord</span></template>
                <template>
                    <span style="text-align: right;">[[item.seq]]</span>
                </template>
            </vaadin-grid-column>
        </kassa-table>

        <paper-dialog id="dialog" modal style="max-width: 350px">
            <kassa-material direction="vertical">
                <paper-input data-field="name" label="Nimi" type="text"></paper-input>
                <div style="display: flex; flex-flow: row nowrap; align-items: flex-end">
                    <paper-input data-field="amount" label="Suurus" type="number" min="0"
                                 style="flex: 1 1 50%"></paper-input>
                    <vaadin-combo-box-light data-field="amountType" item-label-path="label"
                                            item-value-path="value" items="[[productAmountTypeNames]]"
                                            style="flex: 1 1 40%; margin-left: 0.8em">
                        <paper-input label="Ühik">
                            <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                            <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
                        </paper-input>
                    </vaadin-combo-box-light>
                </div>
                <vaadin-combo-box-light data-field="productGroup" item-label-path="name" item-value-path="id"
                                        items="[[productGroups]]">
                    <paper-input label="Grupp">
                        <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                        <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
                    </paper-input>
                </vaadin-combo-box-light>
                <div style="display: flex; flex-flow: row nowrap; align-items: flex-end">
                    <paper-input data-field="price" label="Hind (€)" type="number" min="0" step="0.1"
                                 style="flex: 1 1 50%"></paper-input>
                    <paper-input data-field="seq" label="Järjekord" type="number" min="1" step="1"
                                 style="flex: 1 1 40%; margin-left: 0.8em"></paper-input>
                </div>
                <div style="display: flex; flex-flow: row nowrap; align-items: flex-end">
                    <paper-toggle-button data-field="resourceType" data-true-value="UNLIMITED"
                                         data-false-value="LIMITED">Lõputu?</paper-toggle-button>
                    <paper-toggle-button data-field="status" data-true-value="ACTIVE" data-false-value="DISABLED"
                                         style="margin-left: 1.8em">Käibel?</paper-toggle-button>
                </div>
            </kassa-material>
            <div class="buttons">
                <paper-button dialog-dismiss raised disabled="[[_isRequestLoading]]">Sulge</paper-button>
                <kassa-confirm-button style="margin-right: 16px" confirmed="{{_isRequestLoading}}">Salvesta</kassa-confirm-button>
            </div>
        </paper-dialog>
    `,
    is: "kassa-admin-tooted",
    properties: {
        conventId: {
            type: Number
        },
        products: {
            type: Array
        },
        productGroups: {
            type: Array
        },
        dialog: {
            type: Node
        },
        isActive: {
            type: Boolean,
            value: true
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    observers: ['_loadProducts(pageActive, isActive, conventId)'],
    ready: function () {
        this.set('dialog', this.$.dialog);
    },
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doProductGroupsGet'});
    },
    cleanUp: function() {
        this.set('products', []);
    },
    _loadProducts: function (pageActive, isActive, conventId) {
        if (pageActive) {
            this.fire('kassa-page-loading');
            this.cleanUp();
            this.fire('kassa-backend-action', {
                action: 'doProductsGet',
                conventId: conventId,
                isActive: isActive,
                onSuccess: function () {
                    this.fire('kassa-page-ready', {page: this})
                }.bind(this)
            });
        }
    },
    _mapIdsToValues: function(products, productGroups) {
        products = products.base;
        if ((products !== undefined) && (productGroups !== undefined)) {
            return this.mapIdsToValues(products, {
                'productGroup': [productGroups, 'name'],
            });
        }

        return [];
    },
    _confirmResetSeq: function () {
        this.$.resetSeqDialog.open();
    },
    _resetSeq: function () {
        this.$.resetSeqDialog.close();
        this.fire('kassa-backend-action', {
            action: 'doProductsResetSeq',
            conventId: this.conventId,
            onSuccess: function () {
                this._loadProducts(this.pageActive, this.isActive, this.conventId);
            }.bind(this)
        });
    }
})
