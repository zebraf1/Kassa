import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import {comboBoxNativeInput} from './kassa-combo-box.js';
import '@polymer/iron-ajax/iron-ajax.js';

Polymer({
    _template: html`
        <style include="kassa-combo-box-styles"></style>

        <iron-ajax id="membersGet"
                   url="/api/members"
                   loading="{{loading}}"
                   handle-as="json"
                   method="GET"
                   content-type="application/x-www-form-urlencoded"></iron-ajax>

        <vaadin-combo-box-light id="input"
                                value="{{value}}"
                                disabled="[[disabled]]"
                                filter="{{filter}}"
                                filtered-items="[[members]]"
                                loading="[[loading]]"
                                item-value-path="id"
                                item-label-path="name" on-focusin="_onFocusIn">
            <paper-input label="[[label]]" disabled="[[disabled]]">
                <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
                <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
            </paper-input>
        </vaadin-combo-box-light>
    `,
    is: "kassa-member-picker",
    properties: {
        member: {
            type: Object
        },
        value: {
            type: Number,
            notify: true
        },
        disabled: {
            type: Boolean
        },
        label: {
            type: String
        },
        activeMembers: {
            type: Boolean,
            value: false
        },
        members: {
            type: Array,
            value: []
        },
        filter: {
            type: String
        }
    },
    behaviors: [KassaBehavior],
    observers: [
        '_doMembersGet(filter)',
        '_setDefaultValue(member, value)'
    ],
    _doMembersGet: function (filter) {
        if (filter !== undefined && filter !== '') {
            this.debounce('membersGet', function () {
                const params = {'name': filter};

                if (this.activeMembers) {
                    params['isActive'] = true;
                }

                this.$.membersGet.set('params', params);
                this.$.membersGet.generateRequest().completes.then(function (result) {
                    const data = result.xhr.response.data;
                    this.set('members', data.members);
                }.bind(this));
            }.bind(this), 200);
        }
    },
    _setDefaultValue: function(member, value) {
        if (value === '' && member !== undefined && member !== null) {
            this.set('members', [member]);
            this.async(function () {
                this.set('value', member.id);
            }, 1);

        }
    },
    _onFocusIn: function () {
        comboBoxNativeInput(this.$.input).select();
    }

})
