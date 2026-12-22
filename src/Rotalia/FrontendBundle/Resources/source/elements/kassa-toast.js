import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-toast/paper-toast.js';
import '@polymer/paper-button/paper-button.js';
import '@polymer/iron-icon/iron-icon.js';

Polymer({
    _template: html`
        <style>
            .error {
                --iron-icon-fill-color: var(--kassa-error-color);
            }

            .warning {
                --iron-icon-fill-color: var(--kassa-warning-color);
            }

            .success {
                --iron-icon-fill-color: var(--kassa-success-color);
            }

            span {
                margin: 0 18px;
            }

            span:first-child {
                font-size: 1.3em;
            }

            paper-button {
                background: #323232;
                color: #fff;
                margin-left: auto;
            }

            main {
                margin: 0;
                padding: 0;
                display: flex;
                flex-flow: row wrap;
                align-items: center;
                justify-items: flex-start;
            }

            main > * {
                flex: 0 0 auto;
            }

            [hidden] {
                display: none;
            }
        </style>

        <paper-toast id="errorToast" duration="[[duration]]">
            <main>
                <iron-icon class="error" icon="kassa:error-outline"></iron-icon>
                <div>
                    <span>[[text]]</span><br />
                    <template is="dom-repeat" items="[[details]]">
                        <span>[[item.key]]: [[item.value]]</span><br />
                    </template>
                </div>
                <paper-button on-tap="close">
                    Sulge
                </paper-button>
            </main>
        </paper-toast>
        <paper-toast id="warningToast" duration="[[duration]]">
            <main>
                <iron-icon class="warning" icon="kassa:warning"></iron-icon>
                <span>[[text]]</span><br />
                <paper-button on-tap="close">
                    Sulge
                </paper-button>
            </main>
        </paper-toast>
        <paper-toast id="successToast" duration="[[duration]]">
            <main>
                <iron-icon class="success" icon="kassa:done"></iron-icon>
                <span>[[text]]</span><br />
                <paper-button on-tap="close">
                    Sulge
                </paper-button>
            </main>
        </paper-toast>
    `,
    is: "kassa-toast",
    properties: {
        duration: {
            type: Number,
            value: 3000
        },
        text: {
            type: String,
            value: ""
        },
        details: {
            type: Array,
            value: []
        }
    },
    behaviors: [KassaBehavior],
    success: function (message) {
        this.$.successToast.close();
        this.set('text', message);
        this.set('details', []);
        this.$.successToast.open();
    },
    warning: function (message) {
        this.$.warningToast.close();
        this.set('text', message);
        this.set('details', []);
        this.$.warningToast.open();
    },
    error: function (errorMessage) {
        this.$.errorToast.close();
        this.set('text', errorMessage.message);

        const details = [];
        for (let key in errorMessage.data) {
            if (errorMessage.data.hasOwnProperty(key)) {
                details.push({key: key, value: errorMessage.data[key]})
            }
        }
        this.set('details', details);

        this.$.errorToast.open();
    },
    close: function () {
        this.$.successToast.close();
        this.$.warningToast.close();
        this.$.errorToast.close();
    }
})
