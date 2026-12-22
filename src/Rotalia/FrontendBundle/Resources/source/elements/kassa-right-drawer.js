import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <style>
            :host {
                display: block;
                background-color: #f1f1f1;
                height: 100%;
                box-shadow: -4px 0 4px rgba(0, 0, 0, 0.3);
                padding: 1em;
                text-align: left;
            }

            [hidden] {
                display: none;
            }

        </style>

        <div hidden$="[[!isTrue(activeConvents)]]">
            <h4>Majanduse eestseisja kontod</h4>
            <template is="dom-repeat" items="[[activeConvents]]" as="convent">
                <p>[[convent.name]]: [[convent.settings.bankAccountIban]] <br /> [[convent.settings.bankAccountOwner]] </p>
            </template>
        </div>
    `,
    is: "kassa-right-drawer",
    properties: {
        activeConvents: {
            type: Array,
            value: []
        }
    },
    behaviors: [KassaBehavior],
})
