import '@polymer/polymer/polymer-legacy.js';
import {IronScrollTargetBehavior} from '@polymer/iron-scroll-target-behavior/iron-scroll-target-behavior.js';
import {KassaBehavior} from './kassa-behavior.js';
import {Polymer} from '@polymer/polymer/lib/legacy/polymer-fn.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import '@polymer/paper-fab/paper-fab.js';
import './kassa-icons.js';

Polymer({
    _template: html`
        <style>
            :host {
                pointer-events: none;
            }

            paper-fab {
                --paper-fab-background: var(--kassa-secondary-color);
                --paper-fab-keyboard-focus-background: var(--kassa-secondary-color);
                transition: all 0.4s;
                pointer-events: auto;
            }

            paper-fab.on-scroll {
                transform: scale(0);
            }
        </style>
        <paper-fab icon="kassa:add" id="fab"></paper-fab>
    `,
    is: "kassa-fab",
    properties: {
        scrollTarget: {
            type: HTMLElement
        }
    },
    behaviors: [IronScrollTargetBehavior, KassaBehavior],
    _scrollHandler: function () {
        this.$.fab.classList.add('on-scroll');
        this.debounce('fab-scroll', function () {
            //Isn't scrolled to the bottom
            if (this.scrollTarget.scrollHeight - this.scrollTarget.scrollTop !== this.scrollTarget.clientHeight ||
                this.scrollTarget.scrollHeight === this.scrollTarget.clientHeight) {
                this.$.fab.classList.remove('on-scroll');
            }
        }.bind(this), 200);
    }
})
