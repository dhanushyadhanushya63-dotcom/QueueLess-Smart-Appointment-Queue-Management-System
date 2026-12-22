/**
 * QueueLess – Service Feedback & Star Rating Widget
 * Allows customers to rate completed appointments (1–5 stars + note).
 */

window.QLFeedback = (function () {
  function starHTML(rating) {
    const full = Math.round(rating || 0);
    let out = '';
    for (let i = 1; i <= 5; i++) {
      out += `<i class="bi ${i <= full ? 'bi-star-fill text-warning' : 'bi-star text-muted'}"></i>`;
    }
    return out;
  }

  function openModal(appointmentId, userId) {
    let modalEl = document.getElementById('qlFeedbackModal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'qlFeedbackModal';
      modalEl.className = 'modal fade';
      modalEl.tabIndex = -1;
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 rounded-4 shadow-lg">
            <div class="modal-header border-bottom">
              <h5 class="modal-title h6 fw-bold text-navy mb-0">Rate Your Visit</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4">
              <div class="text-center mb-3" id="qlStarPicker"></div>
              <textarea id="qlFeedbackComment" class="form-control" rows="3" placeholder="Share quick feedback about wait time or service..."></textarea>
            </div>
            <div class="modal-footer border-top">
              <button type="button" class="btn btn-sm btn-ql-outline" data-bs-dismiss="modal">Cancel</button>
              <button type="button" class="btn btn-sm btn-ql-primary" id="qlSubmitFeedbackBtn">Submit Rating</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modalEl);
    }

    const existing = QLStore.getFeedbackForAppointment(appointmentId);
    let currentRating = existing ? existing.rating : 5;
    document.getElementById('qlFeedbackComment').value = existing ? existing.comment : '';

    const drawStars = () => {
      const wrap = document.getElementById('qlStarPicker');
      wrap.innerHTML = [1, 2, 3, 4, 5]
        .map(
          (n) =>
            `<button type="button" class="btn btn-link fs-3 p-1 text-decoration-none" data-rate="${n}" aria-label="Rate ${n} stars">
               <i class="bi ${n <= currentRating ? 'bi-star-fill text-warning' : 'bi-star text-muted'}"></i>
             </button>`
        )
        .join('');
      wrap.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.onclick = () => {
          currentRating = Number(btn.getAttribute('data-rate'));
          drawStars();
        };
      });
    };
    drawStars();

    const modal = new bootstrap.Modal(modalEl);
    modal.show();

    document.getElementById('qlSubmitFeedbackBtn').onclick = () => {
      const comment = document.getElementById('qlFeedbackComment').value;
      const res = QLStore.submitFeedback({ appointmentId, rating: currentRating, comment, userId });
      if (res.ok) {
        modal.hide();
        QLUI.toast('Thank You!', `Submitted ${currentRating}-star feedback.`, 'success');
      }
    };
  }

  return { starHTML, openModal };
})();
