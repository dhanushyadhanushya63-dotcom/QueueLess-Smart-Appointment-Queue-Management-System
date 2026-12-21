/**
 * QueueLess – Auth Page Controller
 */

(function () {
  QLUI.renderBrandLogos();

  const params = new URLSearchParams(window.location.search);
  let mode = params.get('mode') === 'register' ? 'register' : 'login';
  let selectedRole = ['CUSTOMER', 'PROVIDER', 'ADMIN'].includes((params.get('role') || '').toUpperCase())
    ? params.get('role').toUpperCase()
    : 'CUSTOMER';

  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const providerFields = document.getElementById('providerFields');
  const adminRoleBtn = document.getElementById('adminRoleBtn');
  const authAlert = document.getElementById('authAlert');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');

  const demoEmails = {
    CUSTOMER: 'customer@queueless.app',
    PROVIDER: 'provider@queueless.app',
    ADMIN: 'admin@queueless.app'
  };

  function showAlert(msg) {
    authAlert.textContent = msg;
    authAlert.classList.remove('d-none');
  }

  function hideAlert() {
    authAlert.classList.add('d-none');
  }

  function redirectByRole(role) {
    if (role === 'PROVIDER') window.location.href = 'provider.html';
    else if (role === 'ADMIN') window.location.href = 'admin.html';
    else window.location.href = 'customer.html';
  }

  function syncUI() {
    hideAlert();
    const isReg = mode === 'register';
    loginForm.classList.toggle('d-none', isReg);
    registerForm.classList.toggle('d-none', !isReg);

    tabLogin.classList.toggle('bg-white', !isReg);
    tabLogin.classList.toggle('shadow-sm', !isReg);
    tabLogin.classList.toggle('text-muted', isReg);

    tabRegister.classList.toggle('bg-white', isReg);
    tabRegister.classList.toggle('shadow-sm', isReg);
    tabRegister.classList.toggle('text-muted', !isReg);

    // Prevent self-registration as Admin in register mode
    adminRoleBtn.classList.toggle('d-none', isReg);
    if (isReg && selectedRole === 'ADMIN') {
      selectedRole = 'CUSTOMER';
    }

    document.querySelectorAll('.ql-role-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-role') === selectedRole);
    });

    providerFields.classList.toggle('d-none', !(isReg && selectedRole === 'PROVIDER'));

    if (!isReg) {
      loginEmail.placeholder = demoEmails[selectedRole];
    }
  }

  tabLogin.addEventListener('click', () => {
    mode = 'login';
    syncUI();
  });

  tabRegister.addEventListener('click', () => {
    mode = 'register';
    syncUI();
  });

  document.querySelectorAll('.ql-role-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRole = btn.getAttribute('data-role');
      syncUI();
    });
  });

  document.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-toggle-pwd'));
      const icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'bi bi-eye-slash';
      } else {
        input.type = 'password';
        icon.className = 'bi bi-eye';
      }
    });
  });

  document.getElementById('regPassword').addEventListener('input', (e) => {
    const val = e.target.value;
    const bar = document.getElementById('pwdStrengthBar');
    let score = 0;
    if (val.length >= 6) score += 35;
    if (val.length >= 9) score += 20;
    if (/[A-Z]/.test(val) || /\d/.test(val)) score += 25;
    if (/[^A-Za-z0-9]/.test(val)) score += 20;
    bar.style.width = `${Math.min(100, score)}%`;
    bar.style.background = score < 45 ? '#ef4444' : score < 75 ? '#f59e0b' : '#10b981';
  });

  document.querySelectorAll('[data-quick-login]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-quick-login');
      const res = QLStore.quickLogin(role);
      if (res.ok) redirectByRole(role);
    });
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideAlert();
    const email = loginEmail.value.trim();
    const pwd = loginPassword.value;
    if (!email || !pwd) {
      showAlert('Please enter both your email address and password.');
      return;
    }
    const res = QLStore.login(email, pwd, selectedRole);
    if (!res.ok) {
      showAlert(res.error);
      return;
    }
    redirectByRole(res.user.role);
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideAlert();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!name || !email || password.length < 6) {
      showAlert('Please complete all required fields (password minimum 6 characters).');
      return;
    }

    const res = QLStore.register({
      name,
      email,
      phone,
      password,
      role: selectedRole,
      centreName: document.getElementById('regCentreName').value,
      category: document.getElementById('regCategory').value,
      address: document.getElementById('regAddress').value
    });

    if (!res.ok) {
      showAlert(res.error);
      return;
    }
    redirectByRole(res.user.role);
  });

  syncUI();
})();
