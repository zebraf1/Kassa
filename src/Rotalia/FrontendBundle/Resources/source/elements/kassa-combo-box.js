// Combo boxes: vaadin-combo-box-light around a paper-input, the Polymer 3 equivalent of
// vaadin-combo-box 2, which was built on paper-input-container. Its dropdown uses the Material theme.
//
// Usage, in an element that includes the shared style:
//   <style include="kassa-combo-box-styles"></style>
//   <vaadin-combo-box-light value="{{value}}" items="[[items]]" item-label-path="name" ...>
//       <paper-input label="Label" disabled="[[disabled]]">
//           <paper-icon-button slot="suffix" class="clear-button" icon="kassa:clear"></paper-icon-button>
//           <paper-icon-button slot="suffix" class="toggle-button" icon="kassa:arrow-drop-down"></paper-icon-button>
//       </paper-input>
//   </vaadin-combo-box-light>
import '@polymer/polymer/lib/elements/dom-module.js';
import '@polymer/polymer/lib/elements/custom-style.js';
import '@polymer/paper-input/paper-input.js';
import '@polymer/paper-icon-button/paper-icon-button.js';
import '@vaadin/vaadin-combo-box/theme/material/vaadin-combo-box-light.js';
import {html} from '@polymer/polymer/lib/utils/html-tag.js';
import './kassa-icons.js';

const template = html`
<dom-module id="kassa-combo-box-styles">
    <template>
        <style>
            vaadin-combo-box-light {
                display: block;
                padding: 8px 0;
            }

            vaadin-combo-box-light > paper-input {
                /* keeps the clear and toggle buttons on one line in narrow combos */
                white-space: nowrap;
                --paper-input-container: {
                    padding: 0;
                };
                /* Lets the native input shrink, as it did in vaadin-combo-box 2, instead of the
                   iron-input wrapper holding it at its 20-character width when the clear button appears. */
                --paper-input-container-input: {
                    display: contents;
                };
            }

            vaadin-combo-box-light paper-icon-button {
                line-height: 18px !important;
                width: 32px;
                height: 32px;
                padding: 4px;
                text-align: center;
                color: rgba(0, 0, 0, .38);
                cursor: pointer;
                margin-top: -1px;
                --paper-icon-button-ink-color: rgba(0, 0, 0, .54);
            }

            vaadin-combo-box-light paper-icon-button:hover,
            vaadin-combo-box-light[opened] paper-icon-button {
                color: rgba(0, 0, 0, .54);
            }

            vaadin-combo-box-light[opened] paper-icon-button:hover {
                color: rgba(0, 0, 0, .86);
            }

            vaadin-combo-box-light .toggle-button {
                transition: all 0.2s !important;
            }

            vaadin-combo-box-light[opened] .toggle-button {
                transform: rotate(180deg);
            }

            vaadin-combo-box-light:not([has-value]) .clear-button,
            vaadin-combo-box-light[readonly] .clear-button,
            vaadin-combo-box-light[disabled] .clear-button,
            vaadin-combo-box-light[readonly] .toggle-button,
            vaadin-combo-box-light[disabled] .toggle-button {
                display: none;
            }
        </style>
    </template>
</dom-module>
`;

document.head.appendChild(template.content);

// Also in the document scope: PageBehavior moves paper-dialogs, and the combo boxes in them, to <body>.
const documentStyle = html`<custom-style><style include="kassa-combo-box-styles"></style></custom-style>`;
document.head.appendChild(documentStyle.content);

/**
 * The native <input> of a combo box built as above, for selecting its text on focus.
 */
export function comboBoxNativeInput(comboBox) {
    return comboBox.inputElement.inputElement.inputElement;
}
