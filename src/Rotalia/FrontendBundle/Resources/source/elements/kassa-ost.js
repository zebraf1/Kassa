import '@polymer/polymer/polymer-legacy.js';
import {dom} from '@polymer/polymer/lib/legacy/polymer.dom.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/iron-a11y-keys/iron-a11y-keys.js';
import '@polymer/paper-dialog/paper-dialog.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-dialog/paper-dialog.js';
import './kassa-ost-tootegrupp.js';
import './kassa-ost-toode-valitud.js';
import './kassa-confirm-button.js';
import './kassa-material.js';
import './kassa-member-picker.js';

Polymer({
    _template: html`
        <style>
            main {
                display: flex;
                flex-flow: column nowrap;
                padding-bottom: 300px;
            }

        </style>

        <iron-a11y-keys target="[[_memberPicker]]" keys="enter" on-keys-pressed="_selectFilterInput"></iron-a11y-keys>
        <iron-a11y-keys target="[[_filterInput]]" keys="enter" on-keys-pressed="_selectToode"></iron-a11y-keys>
        <iron-a11y-keys target="[[_productCountInput]]" keys="esc"
                        on-keys-pressed="_dismissproductCountDialog"></iron-a11y-keys>
        <iron-a11y-keys target="[[_productCountInput]]" keys="enter"
                        on-keys-pressed="_confirmproductCountDialog"></iron-a11y-keys>


        <main id="mainContent">
            <kassa-material direction="horizontal">
                <kassa-member-picker id="memberPicker"
                                     label="Tasuja"
                                     disabled="[[ostFixed]]"
                                     member="[[member]]"
                                     active-members></kassa-member-picker>

                <span class="row-break" style="font-size: 1.8em">Summa: [[_computeOstTotal(_chosenProducts.*)]]</span>
            </kassa-material>

            <template is="dom-repeat" items="[[_chosenProducts]]" as="product">
                <kassa-ost-valitud-toode product="[[product]]" on-tap="_removeChosenProduct"
                                         fixed="[[ostFixed]]"></kassa-ost-valitud-toode>
            </template>


            <kassa-material direction="horizontal">
                <paper-input id="filterInput" disabled="[[ostFixed]]" label="Otsi toodet" value="{{filterVal}}"
                             on-focusin="_selectFilterInput"></paper-input>
                <kassa-confirm-button class="row-break" disabled$="[[!_chosenProducts.length]]" confirmed="{{ostFixed}}"
                                      double-confirm on-kassa-double-confirm="_doubleConfirmOst">Osta
                </kassa-confirm-button>
            </kassa-material>

            <template is="dom-repeat" items="[[_computeProductGroups(productGroups, products)]]" as="productGroup">
                <kassa-ost-tootegrupp products="[[productGroup.products]]" filter-val="[[filterVal]]"
                                      on-kassa-select-product="_onProductActivated">[[productGroup.name]]
                </kassa-ost-tootegrupp>
            </template>
        </main>


        <paper-dialog id="productCountDialog" modal>
            <kassa-material direction="horizontal">
                <span style="flex: 1 0 auto">[[activeProduct.name]]</span>
                <paper-input id="productCountInput" type="number" min="1" step="1" no-label-float style="flex: 0 1 3em"
                             value="{{activeProduct.count}}" autofocus class="row-break"></paper-input>
                <span> &times; [[formatAmount(activeProduct.amount, activeProduct.amountType)]]</span>
                <span class="row-break">[[_computePrice(activeProduct.count, activeProduct.price)]]</span>
            </kassa-material>

            <div class="buttons">
                <paper-button dialog-dismiss>Katkesta</paper-button>
                <paper-button dialog-confirm on-tap="_onProductChosen" style="margin-right: 16px">Lisa toode
                </paper-button>
            </div>
        </paper-dialog>
    `,
    is: "kassa-ost",
    properties: {
        // Sisse logitud kasutaja
        member: {
            type: Object
        },
        // Kõik tooted, mida saab osta
        products: {
            type: Array
        },
        // Kõik tootegrupid */
        productGroups: {
            type: Array
        },
        conventId: {
            type: Number
        },
        // Kasutaja poolt ostmiseks valitud tooted
        _chosenProducts: {
            type: Array,
            readOnly: true,
            vakue: []
        },
        // Delay timer kahe lisatava toote vahel
        _nextAllowedTime: {
            type: Number,
            value: 0,
            readOnly: true
        },
        _memberPicker: {
            type: HTMLElement,
            readOnly: true
        },
        _filterInput: {
            type: HTMLElement,
            readOnly: true
        },
        _productCountInput: {
            type: HTMLElement,
            readOnly: true
        }
    },
    behaviors: [PageBehavior, KassaBehavior],
    observers: [
        '_loadProducts(pageActive, conventId)'
    ],
    ready: function () {
        // Key bindingute jaoks (a11y-keys)
        this._set_memberPicker(this.$.memberPicker);
        this._set_filterInput(this.$.filterInput);
        this._set_productCountInput(this.$.productCountInput);
    },
    setUp: function () {
        if (this.productGroups === undefined) {
            this.fire('kassa-backend-action', {action: 'doProductGroupsGet'});
        }
    },
    cleanUp: function () {
        this.$.memberPicker.set('value', '');
        this.set('ostFixed', false);
        this.set('products', undefined);
        this._set_chosenProducts([]);
    },
    _loadProducts: function (pageActive, conventId) {
        if (pageActive && (conventId !== undefined)) {
            this.fire('kassa-page-loading');
            this._set_chosenProducts([]);
            this.fire('kassa-backend-action', {
                action: 'doProductsGet',
                conventId: conventId,
                isActive: true,
                onSuccess: function () {
                    this.fire('kassa-page-ready', {page: this})
                }.bind(this)
            });
        }
    },
    _computeProductGroups: function (productGroups, products) {
        if (this.pageActive && this.isTrue(products) && this.isTrue(productGroups)) {
            let i;
            const groups = {};

            for (i = 0; i < products.length; i++) {
                const product = products[i];
                if (!groups[product.productGroup]) {
                    groups[product.productGroup] = [];
                }

                groups[product.productGroup].push(product);
            }

            const result = [];
            for (i = 0; i < productGroups.length; i++) {
                result.push({
                    name: productGroups[i].name,
                    products: typeof groups[productGroups[i].id] === 'undefined' ? [] : groups[productGroups[i].id]
                });
            }

            if (this.isTrue(groups[null])) {
                result.push({name: 'Grupeerimata', products: groups[null]});
            }

            return result
        }

        return []

    },
    _selectFilterInput: function () {
        // Highligthime teksti, et oleks mugavam kirjutada
        // paper input -> iron input -> naitive input element
        this.$.filterInput.inputElement.inputElement.select();
    },
    _computeOstTotal: function (chosenProducts) {
        //Arvutab kuvamiseks ostu summa
        let total = 0;

        for (let i = 0; i < chosenProducts.base.length; i++) {
            total += this.eur2cent(chosenProducts.base[i].count * chosenProducts.base[i].price);
        }

        return this.cent2str(total)
    },
    _selectToode: function () {
        // Enteri vajutamisel vali esimene toode
        const productGroups = this.$.mainContent.querySelectorAll('kassa-ost-tootegrupp');
        for (let i = 0; i < productGroups.length; i++) {
            if (productGroups[i].selectFirst()) {
                return null
            }
        }
    },
    _onProductActivated: function (e) {
        //Avame toote koguse valimis dialoogi
        if (!this.ostFixed && Date.now() > this._nextAllowedTime) {
            this.activeProduct = e.detail;
            this.set('activeProduct.count', "1");
            this.set('filterVal', '');
            this.$.productCountDialog.open();
        }
    },
    _computePrice: function (kogus, hind) {
        // Üksiku toote hind
        return this.eur2str(kogus * hind);
    },
    _confirmproductCountDialog: function () {
        this.$.productCountDialog.close();
        this._onProductChosen();
        this._selectFilterInput();
    },
    _dismissproductCountDialog: function () {
        this.$.productCountDialog.close();
        this._selectFilterInput();
    },
    _onProductChosen: function () {
        //Toode on lisatud valitud toodete hulka

        //Puutetundlikul ekraanil on vaja väikest delayd.
        this._set_nextAllowedTime(Date.now() + 200);

        if ((this.activeProduct.resourceType === 'LIMITED') && (this.activeProduct.storageCount - parseInt(this.activeProduct.count) < 0)) {
            this.fire('kassa-message-warning', 'Kontrolli kas toodet ' + this.activeProduct.name + ' on piisavas koguses');
        }
        //Teeme nö deep-copy
        this.push('_chosenProducts', {
                id: this.activeProduct.id,
                name: this.activeProduct.name,
                amount: this.activeProduct.amount,
                amountType: this.activeProduct.amountType,
                count: this.activeProduct.count,
                price: this.activeProduct.price
        });

        this.async(function () {
            this._selectFilterInput();
        });
    },
    _removeChosenProduct: function (event) {
        if (!this.ostFixed && (dom(event).rootTarget.id === "icon" || dom(event).rootTarget.localName === "paper-icon-button")) {
            this.splice('_chosenProducts', event.model.__data.index, 1);
        }
    },
    _doubleConfirmOst: function () {
        this.fire('kassa-backend-action', {
            action: 'doPurchasePost',
            conventId: this.conventId,
            memberId: this._memberPicker.value,
            basket: this._chosenProducts.map(product => this.pickProperties(product, ['id', 'count', 'price'])),
            onSuccess: function () {
                this.set('ostFixed', false);
                this._set_chosenProducts([]);
                this.$.memberPicker.value = '';
            }.bind(this),
            onError: function () {
                this.set('ostFixed', false);
            }.bind(this)
        });
    }
})
