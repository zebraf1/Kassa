import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {RowDetailsBehavior} from './kassa-row-details-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <style>
            main {
                padding-left: 120px;
                font-size: 13px;
            }

        </style>

        <main hidden$='[[isHidden]]'>
            <pre>[[item.comment]]</pre>
        </main>
    `,
    is: "kassa-ylekanded-row-details",
    properties: {
        name: {
            type: String,
            value: "kassa-ylekanded"
        },
        item: {
            type: Object
        }
    },
    behaviors: [KassaBehavior, RowDetailsBehavior]
})
