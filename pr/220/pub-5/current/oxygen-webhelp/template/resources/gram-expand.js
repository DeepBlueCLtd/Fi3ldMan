/* Opens every GramFrame on the page with its image expanded.

   GramFrame draws a gram no wider than the image's own pixels ("screen"
   sizing never enlarges), so a 902px gram sat in the left half of a frame
   that is now as wide as the window. Its expand button (⤡) stretches the
   image to fill the frame and the window's height, which is the view an
   analyst wants. This presses it for them, once, when the page loads.
   The button still works: a reader who collapses the image keeps it
   collapsed until they leave the page.

   It waits until every instance has its image: expanding sizes the image
   from its natural size, and an instance whose image has not arrived yet
   has none. GramFrame reports that through its state listener
   (imageDetails.naturalWidth). setExpandState applies to every instance,
   so it is called once, after the last image arrives.

   A no-op on a page without a gram, which is every pub-5 page. Loaded after
   gramframe.bundle.js (both `defer`, so in order); see topic-page-head.xml. */
(function () {
  function start() {
    var gf = window.GramFrame;
    var expected = document.querySelectorAll('.gram-frame-container').length;
    if (!gf || !expected) return;

    var loaded = {};
    var done = false;
    gf.addStateListener(function (state) {
      var image = state && state.imageDetails;
      if (done || !image || !(image.naturalWidth > 0)) return;
      loaded[state.instanceId] = true;
      if (Object.keys(loaded).length < expected) return;
      done = true;
      // Not from inside the listener: expanding dispatches state again.
      setTimeout(function () {
        if (!gf.getExpandState()) gf.setExpandState(true);
      }, 0);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
