// 用户数据管理
const UserManager = {
  defaultUsers: [
    { username: 'admin', password: 'admin123', role: '管理员', email: 'admin@example.com' },
    { username: 'user', password: 'user123', role: '普通用户', email: 'user@example.com' }
  ],

  getUsers() {
    const stored = localStorage.getItem('admin_users');
    if (stored) return JSON.parse(stored);
    this.saveUsers(this.defaultUsers);
    return this.defaultUsers;
  },

  saveUsers(users) {
    localStorage.setItem('admin_users', JSON.stringify(users));
  },

  login(username, password) {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      const session = { ...user };
      delete session.password;
      sessionStorage.setItem('admin_session', JSON.stringify(session));
      return { success: true, user: session };
    }
    return { success: false, message: '用户名或密码错误' };
  },

  register(username, password, role, email) {
    const users = this.getUsers();
    if (users.some(u => u.username === username)) {
      return { success: false, message: '用户名已存在' };
    }
    users.push({ username, password, role, email });
    this.saveUsers(users);
    return { success: true, message: '注册成功' };
  },

  getSession() {
    const session = sessionStorage.getItem('admin_session');
    return session ? JSON.parse(session) : null;
  },

  logout() {
    sessionStorage.removeItem('admin_session');
  }
};

// UI控制器
const UIController = {
  showAuth() {
    document.getElementById('auth-page').style.display = 'flex';
    document.getElementById('admin-page').style.display = 'none';
  },

  showAdmin() {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('admin-page').style.display = 'block';
    this.updateUserInfo();
    this.showPage('dashboard');
  },

  updateUserInfo() {
    const session = UserManager.getSession();
    if (session) {
      document.getElementById('user-name').textContent = session.username;
      document.getElementById('user-avatar').textContent = session.username.charAt(0).toUpperCase();
    }
  },

  showPage(pageId) {
    document.querySelectorAll('.page-content').forEach(p => p.style.display = 'none');
    document.getElementById(pageId + '-page').style.display = 'block';
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    document.querySelector(`[data-page="${pageId}"]`)?.classList.add('active');
    if (pageId === 'dashboard') PageRenderer.renderDashboard();
    if (pageId === 'users') PageRenderer.renderUsers();
    if (pageId === 'orders') PageRenderer.renderOrders();
  },

  showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
  }
};

// 页面数据
const PageData = {
  recentOrders: [
    { id: 'ORD001', user: '张三', amount: 299.00, status: '已完成', date: '2026-05-06' },
    { id: 'ORD002', user: '李四', amount: 159.00, status: '处理中', date: '2026-05-06' },
    { id: 'ORD003', user: '王五', amount: 899.00, status: '已完成', date: '2026-05-05' },
    { id: 'ORD004', user: '赵六', amount: 459.00, status: '已取消', date: '2026-05-05' },
    { id: 'ORD005', user: '孙七', amount: 1299.00, status: '已完成', date: '2026-05-04' }
  ],
  users: [
    { id: 1, username: 'admin', email: 'admin@example.com', role: '管理员', status: '正常', createTime: '2025-01-01' },
    { id: 2, username: 'user', email: 'user@example.com', role: '普通用户', status: '正常', createTime: '2025-01-15' },
    { id: 3, username: 'test01', email: 'test01@example.com', role: '普通用户', status: '正常', createTime: '2026-03-10' },
    { id: 4, username: 'demo', email: 'demo@example.com', role: '普通用户', status: '禁用', createTime: '2026-04-20' }
  ],
  orders: [
    { id: 'ORD001', customer: '张三', product: 'iPhone 15 Pro', amount: 8999.00, status: '已完成', date: '2026-05-06' },
    { id: 'ORD002', customer: '李四', product: 'MacBook Air', amount: 9999.00, status: '处理中', date: '2026-05-06' },
    { id: 'ORD003', customer: '王五', product: 'AirPods Pro', amount: 1899.00, status: '已完成', date: '2026-05-05' },
    { id: 'ORD004', customer: '赵六', product: 'iPad Air', amount: 4599.00, status: '已取消', date: '2026-05-05' },
    { id: 'ORD005', customer: '孙七', product: 'Apple Watch', amount: 2999.00, status: '已完成', date: '2026-05-04' },
    { id: 'ORD006', customer: '周八', product: 'iPhone 14', amount: 5999.00, status: '处理中', date: '2026-05-04' }
  ]
};

// 渲染器
const PageRenderer = {
  renderDashboard() {
    const tbody = document.querySelector('#dashboard-page tbody');
    if (tbody) {
      tbody.innerHTML = PageData.recentOrders.map(o => `
        <tr>
          <td>${o.id}</td><td>${o.user}</td><td>¥${o.amount.toFixed(2)}</td>
          <td><span class="badge badge-${o.status === '已完成' ? 'success' : o.status === '处理中' ? 'warning' : 'danger'}">${o.status}</span></td>
          <td>${o.date}</td>
        </tr>`).join('');
    }
  },
  renderUsers() {
    const tbody = document.querySelector('#users-page tbody');
    if (tbody) {
      tbody.innerHTML = PageData.users.map(u => `
        <tr>
          <td>${u.id}</td><td>${u.username}</td><td>${u.email}</td><td>${u.role}</td>
          <td><span class="badge badge-${u.status === '正常' ? 'success' : 'danger'}">${u.status}</span></td>
          <td>${u.createTime}</td>
          <td><button class="btn btn-sm btn-outline">编辑</button><button class="btn btn-sm btn-outline">${u.status === '正常' ? '禁用' : '启用'}</button></td>
        </tr>`).join('');
    }
  },
  renderOrders() {
    const tbody = document.querySelector('#orders-page tbody');
    if (tbody) {
      tbody.innerHTML = PageData.orders.map(o => `
        <tr>
          <td>${o.id}</td><td>${o.customer}</td><td>${o.product}</td><td>¥${o.amount.toFixed(2)}</td>
          <td><span class="badge badge-${o.status === '已完成' ? 'success' : o.status === '处理中' ? 'info' : 'danger'}">${o.status}</span></td>
          <td>${o.date}</td>
          <td><button class="btn btn-sm btn-outline">查看</button><button class="btn btn-sm btn-primary">处理</button></td>
        </tr>`).join('');
    }
  }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  if (UserManager.getSession()) UIController.showAdmin();
  else UIController.showAuth();

  // 登录
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value;
    const result = UserManager.login(u, p);
    if (result.success) { UIController.showToast('登录成功', 'success'); UIController.showAdmin(); }
    else UIController.showToast(result.message, 'error');
  });

  // 注册
  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('reg-username').value.trim();
    const p = document.getElementById('reg-password').value;
    const cp = document.getElementById('reg-confirm-password').value;
    const e2 = document.getElementById('reg-email').value.trim();
    const r = document.getElementById('reg-role').value;
    if (p !== cp) { UIController.showToast('两次密码输入不一致', 'error'); return; }
    if (p.length < 6) { UIController.showToast('密码长度至少6位', 'error'); return; }
    const result = UserManager.register(u, p, r, e2);
    if (result.success) {
      UIController.showToast('注册成功，请登录', 'success');
      document.querySelectorAll('.auth-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
      document.querySelectorAll('.auth-form').forEach((f, i) => f.classList.toggle('active', i === 0));
    } else UIController.showToast(result.message, 'error');
  });

  // 退出
  document.getElementById('logout-btn').addEventListener('click', () => {
    UserManager.logout();
    UIController.showAuth();
    UIController.showToast('已退出登录', 'success');
  });

  // 菜单点击
  document.querySelectorAll('.sidebar-menu a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const page = a.dataset.page;
      if (page) UIController.showPage(page);
    });
  });

  // 标签切换
  document.querySelectorAll('.auth-tab').forEach((tab, i) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.auth-form')[i].classList.add('active');
    });
  });
});
