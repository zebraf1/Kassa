import {registerStyles, css} from '@vaadin/vaadin-themable-mixin/register-styles.js';

// Theme for the vaadin-button elements inside vaadin-date-picker's overlay ("Täna" / "Katkesta").
// vaadin-button 1 drew a native <button part="button">; vaadin-button 2 is the button itself.
registerStyles('vaadin-button', css`
    :host {
        display: inline-flex;
        align-items: center;
        box-sizing: border-box;
        padding: 6px 12px;
        /* the native button's default font, which the old buttons showed */
        font-family: Arial, sans-serif;
        font-size: 14px;
        line-height: 1.4;
        cursor: pointer;
        border: 1px solid transparent;
        border-radius: 4px;

        background: var(--kassa-secondary-color);
        color: #FFF;
        height: 2.5em;

        box-shadow: 0 2px 2px 0 rgba(0, 0, 0, 0.14),
        0 1px 5px 0 rgba(0, 0, 0, 0.12),
        0 3px 1px -2px rgba(0, 0, 0, 0.2);
    }
`, {moduleId: 'kassa-vaadin-button-style'});
