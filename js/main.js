/* Entry point. Scripts are plain (not ES modules) so index.html also works from disk. */
(function (LS) {
  'use strict';
  LS.shell.init();
  LS.desktop.init();
})(window.LS);
