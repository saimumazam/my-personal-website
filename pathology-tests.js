// Pathology catalogue intentionally cleared at the owner's request.
// Add new verified test entries here when the owner supplies them.
const pathologyTests = [];

function renderPathologyTests(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const message = document.createElement("p");
  message.className = "pathology-empty-state";
  message.setAttribute("role", "status");
  message.textContent = "No pathology tests are listed at the moment. New tests will be added soon.";
  target.replaceChildren(message);
}
