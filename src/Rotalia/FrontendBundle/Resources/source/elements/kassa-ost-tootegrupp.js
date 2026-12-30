import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-ost-toode.js';

Polymer({
    _template: html`
        <style>
            h3 {
                margin-left: 1em;
            }

            #items {
                display: flex;
                flex-flow: row wrap;
                align-content: flex-start;
                justify-content: space-between;
            }

            #items > * {
                flex: 1 0 16.8em;
                margin: 0.2em;
            }

        </style>

        <h3 hidden$="[[!productsCount]]">
            <slot></slot>
        </h3>

        <div id="items">
            <template is="dom-repeat" items=[[products]] as="product" filter="[[_filter(filterVal)]]"
                      rendered-item-count="{{productsCount}}">
                <kassa-ost-toode product="[[product]]" on-tap="_selectProduct"></kassa-ost-toode>
            </template>
            <template is="dom-repeat" items=[[products]] as="product" filter="[[_filter(filterVal)]]">
                <div></div>
            </template>
        </div>
    `,
    is: "kassa-ost-tootegrupp",
    properties: {
        products: {
            type: Array
        },
        filterVal: {
            type: String,
            value: ''
        }
    },
    behaviors: [KassaBehavior],
    selectFirst: function () {
        const first = this.$.items.querySelector('kassa-ost-toode');
        if (this.isTrue(first)) {
            this._selectProduct({model: {product: first.product}});
            return true
        }
        return false
    },
    _filter: function (val) {
        return function (product) {
            if (!val) return true;
            if (!product) return false;
            return product.name && ~product.name.toLowerCase().indexOf(val.toLowerCase());
        };
    },

    _selectProduct: function (e) {
        this.fire('kassa-select-product', e.model.product);
    }

})
