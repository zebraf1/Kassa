import {registerStyles, css} from '@vaadin/vaadin-themable-mixin/register-styles.js';

// Look of vaadin-date-picker 2 and vaadin-text-field 1 (Polymer 2), which drew these defaults
// themselves. Their Polymer 3 successors are used unthemed (src/) and styled here instead. Must be
// imported before vaadin-date-picker is defined.

// The icon font of vaadin-date-picker 2 (clear, calendar, year separator). @font-face only works in
// the document scope, not inside a shadow root.
const fontStyle = document.createElement('style');
fontStyle.textContent = `
    @font-face {
        font-family: 'vaadin-date-picker-icons';
        src: url(data:application/font-woff;charset=utf-8;base64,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) format('woff');
        font-weight: normal;
        font-style: normal;
    }
`;
document.head.appendChild(fontStyle);

// vaadin-text-field 1 "default theme"
registerStyles('vaadin-date-picker-text-field', css`
    :host {
        width: 175px;
    }

    [part="label"] {
        font-size: 0.875em;
        font-weight: 600;
        margin-bottom: 0.25em;
    }

    [part="input-field"] {
        border: 1px solid rgba(0, 0, 0, 0.3);
        background-color: #fff;
        padding: 0.25em;
    }

    :host([focused]) [part="input-field"] {
        box-shadow: 0 0 2px 2px Highlight;
    }

    :host([invalid]) [part="input-field"] {
        border-color: red;
    }

    :host([disabled]) {
        opacity: 0.5;
    }

    [part="value"] {
        border: 0;
        background: transparent;
        padding: 0;
        margin: 0;
        font: inherit;
        outline: none;
        box-shadow: none;
    }

    [part="error-message"] {
        font-size: 0.875em;
        margin-top: 0.25em;
        color: red;
    }

    [part="clear-button"] {
        font-family: 'vaadin-date-picker-icons';
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    [part="clear-button"]::before {
        content: "\\e901";
    }
`, {moduleId: 'kassa-date-picker-text-field-styles'});

registerStyles('vaadin-date-picker', css`
    :host {
        width: 175px;
    }

    [part="toggle-button"] {
        font-family: 'vaadin-date-picker-icons';
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    [part="toggle-button"]::before {
        content: "\\e902";
    }

    :host([disabled]) [part="toggle-button"],
    :host([readonly]) [part="toggle-button"] {
        display: none;
    }
`, {moduleId: 'kassa-date-picker-styles'});

registerStyles('vaadin-date-picker-overlay', css`
    [part="overlay"] {
        box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.3);
        width: 420px;
        max-height: 100%;
    }
`, {moduleId: 'kassa-date-picker-overlay-styles'});

registerStyles('vaadin-date-picker-overlay-content', css`
    [part="overlay-header"] {
        background: #eee;
        padding: 1em;
        position: relative;
    }

    [part="clear-button"],
    [part="toggle-button"] {
        font-family: 'vaadin-date-picker-icons';
        height: 1.4em;
        width: 1.4em;
        font-size: 1.4em;
        margin-left: 0.6em;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    [part="clear-button"]::before {
        content: "\\e901";
    }

    [part="toggle-button"]::before {
        content: "\\e902";
    }

    [part="years-toggle-button"] {
        background: #eee;
        align-items: center;
    }

    [part="years-toggle-button"]::before {
        font-family: 'vaadin-date-picker-icons';
        content: "\\e900";
        font-size: 1.4em;
        line-height: 1em;
    }

    [part="years"] {
        background: #ddd;
        cursor: pointer;
    }

    [part="years"]::before {
        border-left-color: #fff;
        z-index: 1;
    }

    [part="toolbar"] {
        padding: 1em;
        background: #eee;
    }

    [part="year-number"],
    [part="year-separator"] {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 50%;
        transform: translateY(-50%);
    }

    [part="year-separator"]::after {
        font-family: 'vaadin-date-picker-icons';
        content: "\\e903";
        font-size: 4px;
    }
`, {moduleId: 'kassa-date-picker-overlay-content-styles'});

registerStyles('vaadin-month-calendar', css`
    :host {
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
    }

    [part="weekday"]:empty,
    [part="week-numbers"] {
        width: 2em;
    }

    [part="month-header"],
    [part="weekday"],
    [part="week-number"],
    [part="date"] {
        text-align: center;
        cursor: default;
        box-sizing: border-box;
        padding: 0.5em 0;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    [part="month-header"],
    [part="date"][selected] {
        font-weight: 600;
    }

    [part="weekday"],
    [part="week-number"] {
        opacity: 0.5;
    }

    [part="week-number"],
    [part="date"] {
        height: 2.5em;
    }

    [part="date"]:not(:empty) {
        cursor: pointer;
    }

    [part="date"][focused] {
        background: #eee;
    }

    :host([focused]) [part="date"][focused] {
        background: #ddd;
    }

    [part="date"][disabled] {
        opacity: 0.3;
        cursor: default;
    }
`, {moduleId: 'kassa-month-calendar-styles'});
