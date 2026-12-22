import '@polymer/polymer/polymer-legacy.js';
import {IronA11yKeysBehavior} from '@polymer/iron-a11y-keys-behavior/iron-a11y-keys-behavior.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-button/paper-button.js';
import '@polymer/paper-spinner/paper-spinner.js';
import '@polymer/iron-icon/iron-icon.js';
import './kassa-icons.js';

Polymer({
    _template: html`
        <style>
            :host {
                display: flex;
                flex-flow: column nowrap;
                min-width: 8em;
            }

            div {
                display: flex;
                align-items: center;
            }

            paper-button {
                margin: 0;
            }

            #backButton {
                min-width: 2.5em;
                margin-right: 0.1em;
                border-top-right-radius: 0;
                border-bottom-right-radius: 0;
            }

            #doubleConfirmButton {
                border-top-left-radius: 0;
                border-bottom-left-radius: 0;
                flex: 1 1 auto;
            }

            paper-spinner {
                align-self: center;
                height: 2.1em;
                width: 2.1em;
                margin: 0.2em;
            }

            [hidden] {
                display: none;
            }


        </style>

        <paper-button id="confirmButton" disabled="[[disabled]]" on-tap="_onConfirm" hidden$="{{confirmed}}" raised>
            <slot></slot>
        </paper-button>
        <div hidden$="[[_computeContainerHidden(confirmed, loading)]]">
            <paper-button id="backButton" on-tap="_onCancel" disabled="[[disabled]]" raised>
                <iron-icon icon="kassa:arrow-back"></iron-icon>
            </paper-button>
            <paper-button id="doubleConfirmButton" on-tap="_onDoubleConfirm" disabled="[[disabled]]" raised>Kinnita
            </paper-button>
        </div>
        <paper-spinner hidden$="[[_computeLoadingHidden(confirmed, loading)]]" active></paper-spinner>
    `,
    is: "kassa-confirm-button",
    properties: {
        disabled: {
            type: Boolean,
            value: false
        },
        doubleConfirm: {
            type: Boolean,
            value: false
        },
        confirmed: {
            type: Boolean,
            value: false,
            notify: true
        },
        loading: {
            type: Boolean,
            value: false,
            readOnly: true,
        }
    },
    hostAttributes: {
        tabIndex: 0
    },
    behaviors: [IronA11yKeysBehavior, KassaBehavior],
    listeners: {
        'focus': '_onFocus',
        'blur': '_onBlur'
    },
    keyBindings: {
        'space': '_onKeyPress',
        'enter': '_onKeyPress'
    },
    reset: function () {
        this.set('confirmed', false);
        this._setLoading(false);
    },
    _computeContainerHidden: function (confirmed, loading) {
        return !confirmed || loading
    },
    _computeLoadingHidden: function (confirmed, loading) {
        return !confirmed || !loading
    },
    _onConfirm: function () {
        this.fire('kassa-confirm');
        this.set('confirmed', true);
        this._setLoading(true);
        if (this.doubleConfirm) {
            setTimeout(function () {
                this._setLoading(false);
            }.bind(this), 500);
        }
    },
    _onCancel: function () {
        this.set('confirmed', false);
    },
    _onDoubleConfirm: function () {
        this.fire('kassa-double-confirm');
        this._setLoading(true);
    },
    _onKeyPress: function () {
        if (!this.loading && !this.disabled) {
            if (!this.confirmed) {
                this._onConfirm();
            } else {
                this._onDoubleConfirm();
            }
        }
    },
    _onFocus: function () {
        this.$.confirmButton.toggleClass('keyboard-focus', true);
        this.$.doubleConfirmButton.toggleClass('keyboard-focus', true);
    },
    _onBlur: function () {
        this.$.confirmButton.toggleClass('keyboard-focus', false);
        this.$.doubleConfirmButton.toggleClass('keyboard-focus', false);
    }
})
