import '@polymer/polymer/polymer-legacy.js';
import {IronA11yKeysBehavior} from '@polymer/iron-a11y-keys-behavior/iron-a11y-keys-behavior.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <slot></slot>
        <span>[[_selectedName]]</span>
    `,
    is: "kassa-rotating-selector",
    properties: {
        member: {
            type: Object
        },
        activeConvents: {
            type: Array,
            value: []
        },
        conventId: {
            type: Number,
            notify: true
        },
        _selectedName: {
            type: String
        },
        _selectedConventNr: {
            type: Number
        }
    },
    hostAttributes: {
        tabIndex: 0
    },
    listeners: {
        'tap': '_rotate'
    },
    observers: ['_initiateSelect(member, activeConvents)'],
    behaviors: [KassaBehavior, IronA11yKeysBehavior],
    keyBindings: {
        'enter': '_rotate',
        'space': '_rotate'
    },
    _initiateSelect: function (member, els) {
        if (this.isTrue(member) && this.conventId === undefined) {
            for (let i = 0; i < els.length; i++) {
                if (member.conventId === els[i].id) {
                    this.set('_selectedConventNr', i);
                    this.set('_selectedName', els[i].name);
                    this.set('conventId', els[i].id);
                    return;
                }
            }

            if (els.length >= 1) {
                this.set('_selectedConventNr', 0);
                this.set('_selectedName', els[0].name);
                this.set('conventId', els[0].id);
            }
        }
    },
    _rotate: function () {
        this.set('_selectedConventNr', (this._selectedConventNr + 1) % this.activeConvents.length);
        this.set('_selectedName', this.activeConvents[this._selectedConventNr].name);
        this.async(function () {
            this.set('conventId', this.activeConvents[this._selectedConventNr].id);
        }.bind(this), 1);
    }
})
