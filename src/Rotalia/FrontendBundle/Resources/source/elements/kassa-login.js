import '@polymer/polymer/polymer-legacy.js';
import {IronA11yKeysBehavior} from '@polymer/iron-a11y-keys-behavior/iron-a11y-keys-behavior.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-toggle-button/paper-toggle-button.js';
import './kassa-confirm-button.js';
import './kassa-material.js';

Polymer({
    _template: html`
        <style>
            main {
                display: flex;
                flex-flow: column nowrap;
                max-width: 20em;
                padding-bottom: 300px;
            }

            paper-toggle-button {
                --paper-toggle-button-label-color: var(--secondary-text-color);
            }

        </style>

        <main hidden$="[[_hideForm]]">
            <form name="loginForm" id="loginForm" action="index.html">
                <paper-input name="username" label="Kasutajanimi" type="text" disabled="[[confirmed]]"
                             value="{{username}}" required autocomplete="username"></paper-input>
                <paper-input name="password" label="Parool" type="password" disabled="[[confirmed]]"
                             value="{{password}}" required autocomplete="current-password"></paper-input>
                <kassa-material direction="horizontal" flat>
                    <paper-toggle-button disabled="[[confirmed]]" checked="{{rememberMe}}">Pea mind meeles</paper-toggle-button>
                    <kassa-confirm-button id="confirmButton" confirmed="{{confirmed}}" on-kassa-confirm="_doLogin" class="row-break">Sisene
                    </kassa-confirm-button>
                </kassa-material>
            </form>
        </main>
    `,
    is: "kassa-login",
    properties: {
        username: {
            type: String
        },
        password: {
            type: String
        },
        rememberMe: {
            type: Boolean,
            value: true
        },
        _hideForm: {
            type: Boolean,
            readOnly: true,
            value: true
        }
    },
    behaviors: [IronA11yKeysBehavior, KassaBehavior, PageBehavior],
    keyBindings: {
        'enter': '_doLogin'
    },
    setUp: function () {
        this.fire('kassa-backend-action', {
            action: 'doAuthenticationGet', onSuccess: function () {
                this._set_hideForm(false);
                this.fire('kassa-page-ready', {page: this});
            }.bind(this)
        })
    },
    cleanUp: function () {
        this.$.confirmButton.reset();
        this.set('username', '');
        this.set('password', '');
        this.set('rememberMe', true);
    },
    _doLogin: function (event) {
        // Kui vajutati eneterit, siis ära tee midagi.
        event.preventDefault();

        if (this._hideForm) {
            return null
        }

        this.set('confirmed', true);
        this.$.confirmButton._setLoading(true);

        this.fire('kassa-backend-action',
            {
                action: 'doLogin', username: this.username, password: this.password, rememberMe: this.rememberMe,
                onError: function () {
                    this.$.confirmButton.reset();
                    this.set('password', '');
                }.bind(this)
            })
    }
})
