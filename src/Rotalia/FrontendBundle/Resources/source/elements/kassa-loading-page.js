import '@polymer/polymer/polymer-legacy.js';
import {KassaBehavior} from './kassa-behavior.js';
import {PageBehavior} from './kassa-page-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-spinner/paper-spinner.js';

Polymer({
    _template: html`
        <style>
            :host {
                position: absolute;
                top: 0;
                right: 0;
                bottom: 0;
                left: 0;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }
        </style>
        <paper-spinner active style="height:25px; width: 25px"></paper-spinner>
    `,
    is: "kassa-loading-page",
    behaviors: [KassaBehavior, PageBehavior]
})
