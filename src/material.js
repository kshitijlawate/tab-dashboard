import "@material/web/divider/divider.js";
import "@material/web/iconbutton/filled-icon-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import "@material/web/textfield/outlined-text-field.js";
import { styles as typescaleStyles } from "@material/web/typography/md-typescale-styles.js";

if (typescaleStyles.styleSheet) {
  document.adoptedStyleSheets = [
    ...document.adoptedStyleSheets,
    typescaleStyles.styleSheet,
  ];
}
