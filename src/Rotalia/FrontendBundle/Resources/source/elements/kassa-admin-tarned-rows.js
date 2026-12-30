import '@polymer/polymer/polymer-legacy.js';
import {dom} from '@polymer/polymer/lib/legacy/polymer.dom.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-button/paper-button.js';
import {comboBoxNativeInput} from './kassa-combo-box.js';
import './kassa-ost-toode-valitud.js';

Polymer({
    _template: html`
        <style include="kassa-combo-box-styles"></style>
        <style>
            [hidden] {
                display: none;
            }
        </style>


        <kassa-material direction="vertical">
            <kassa-material direction="horizontal" flat style="align-self: stretch">
                <vaadin-combo-box-light id="input"
                                        selected-item="{{selectedItem}}"
                                        items="[[products]]"
                                        item-value-path="id"
                                        item-label-path="name"
                                        on-focusin="_onFocusIn"
                                        disabled="[[disabled]]">
                    <template>
                        [[item.name]]<br>
                        Suurus: [[formatAmount(item.amount, item.amountType)]]
                    </template>
                    <paper-input label="Toode" disabled="[[disabled]]">
                        <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                        <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
                    </paper-input>
                </vaadin-combo-box-light>
                <paper-button raised on-tap="_addProduct"  class="row-break" disabled="[[disabled]]">Lisa</paper-button>
            </kassa-material>
            <paper-input id="productCountInput" type="number" min="1" step="1"
                         value="{{productCount}}" label="Kogus" disabled="[[disabled]]"></paper-input>
            <paper-input label="[[priceDescription]] (€)" hidden$="[[_isPriceHidden(priceDescription)]]" type="number" step="0.1"
                         value="{{productPrice}}" disabled="[[disabled]]"></paper-input>
        </kassa-material>

        <template is="dom-repeat" items="[[chosenProducts]]" as="product">
            <kassa-ost-valitud-toode product="[[product]]" on-tap="_removeProduct" fixed="[[disabled]]"></kassa-ost-valitud-toode>
        </template>
    `,
    is: "kassa-admin-tarned-rows",
    properties: {
        products: {
            type: Array
        },
        chosenProducts: {
            type: Array,
            value: []
        },
        value: {
            type: Array,
            value: [],
            computed: '_computeValue(chosenProducts.*)',
            notify: true
        },
        selectedItem: {
            type: Object,
            value: null
        },
        productCount: {
            type: Number,
            value: 0
        },
        productPrice: {
            type: Number,
            value: 0
        },
        disabled: {
            type: Boolean,
            value: false
        },
        // If null, don't include price
        priceDescription: {
            type: String,
            value: null
        }
    },
    behaviors: [KassaBehavior],
    _onFocusIn: function () {
        comboBoxNativeInput(this.$.input).select();
    },
    _addProduct: function () {
        if (this.selectedItem !== null) {
            this.splice('chosenProducts', 0, 0, {
                id: this.selectedItem.id,
                name: this.selectedItem.name,
                amount: this.selectedItem.amount,
                amountType: this.selectedItem.amountType,
                count: this.productCount,
                price: this.productPrice
            });

            this.set('selectedItem', null);
            this.set('productCount', 0);
            this.set('productPrice', 0);
        }
    },
    _removeProduct: function (event) {
        if (dom(event).rootTarget.id === "icon" || dom(event).rootTarget.localName === "paper-icon-button") {
            this.splice('chosenProducts', event.model.__data.index, 1);
        }
    },
    clear: function () {
        this.set('chosenProducts', []);
        this.set('selectedItem', null);
        this.set('productCount', 0);
        this.set('productPrice', 0);
    },
    _computeValue: function(chosenProducts){
        return chosenProducts.base.map(product => this.pickProperties(product, ['id', 'count', 'price'], ['productId', 'count', 'currentPrice']));
    },
    _isPriceHidden: function (priceDescription) {
        return priceDescription === null || priceDescription === undefined;
    }

})
