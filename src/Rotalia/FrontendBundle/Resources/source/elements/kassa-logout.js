import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';

Polymer({
    _template: html`
        <style>
        </style>
    `,
    is: "kassa-logout",
    behaviors: [KassaBehavior, PageBehavior],
    setUp: function () {
        this.fire('kassa-backend-action', {action: 'doLogout'});
    }
})
