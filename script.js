document.addEventListener("DOMContentLoaded", () => {
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");
  const loginForm = document.getElementById("login-form");
  const userDisplay = document.getElementById("user-display");
  const logoutBtn = document.getElementById("logout-btn");
  const form = document.getElementById("expense-form");
  const list = document.getElementById("expense-list");
  const submitBtn = form.querySelector("button[type='submit']");
  const dateInput = document.getElementById("date");
  const monthFilter = document.getElementById("month-filter");
  const prevMonthBtn = document.getElementById("prev-month-btn");
  const nextMonthBtn = document.getElementById("next-month-btn");
  const monthIncomeSpan = document.getElementById("month-income");
  const monthExpenseSpan = document.getElementById("month-expense");
  const monthTotalSpan = document.getElementById("month-total");

  let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
  let currentUser = "";
  let isEditing = false;
  let editId = null;

  // 초기 월 설정 (이번 달)
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  monthFilter.value = `${currentYear}-${currentMonth}`;

  // 데이터 저장 함수
  function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }

  // 로그인 처리
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (password !== "0126") {
      alert("비밀번호가 틀렸습니다.");
      return;
    }

    if (username) {
      currentUser = username;
      userDisplay.textContent = `(${currentUser}님)`;
      loginView.style.display = "none";
      appView.style.display = "block";
      resetForm();
      render(); // 로그인 시 저장된 데이터 화면에 표시
    }
  });

  // 로그아웃 처리
  logoutBtn.addEventListener("click", () => {
    currentUser = "";
    loginView.style.display = "block";
    appView.style.display = "none";
    loginForm.reset();
  });

  // 폼 리셋 후 날짜를 오늘로 재설정하는 함수
  function resetForm() {
    form.reset();
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
    
    isEditing = false;
    editId = null;
    submitBtn.textContent = "추가";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = document.getElementById("type").value;
    const title = document.getElementById("title").value;
    const amount = parseInt(document.getElementById("amount").value, 10);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (isEditing) {
      // 수정 모드일 때
      expenses = expenses.map((item) => {
        if (item.id === editId) {
          return { ...item, type, title, amount, category, date };
        }
        return item;
      });
    } else {
      // 추가 모드일 때
      const expense = {
        id: Date.now(),
        user: currentUser,
        type,
        title,
        amount,
        category,
        date,
      };
      expenses.push(expense);
    }

    saveExpenses(); // 데이터 변경 시 저장
    render();
    resetForm();
  });

  // 월 필터 변경 시 다시 렌더링
  monthFilter.addEventListener("change", () => {
    render();
  });

  // 이전 달/다음 달 버튼 기능
  function changeMonth(offset) {
    if (!monthFilter.value) return;
    const [year, month] = monthFilter.value.split("-").map(Number);
    const date = new Date(year, month - 1 + offset, 1);
    
    const newYear = date.getFullYear();
    const newMonth = String(date.getMonth() + 1).padStart(2, "0");
    monthFilter.value = `${newYear}-${newMonth}`;
    render();
  }

  prevMonthBtn.addEventListener("click", () => {
    changeMonth(-1);
  });

  nextMonthBtn.addEventListener("click", () => {
    changeMonth(1);
  });

  list.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      const id = parseInt(e.target.dataset.id, 10);
      expenses = expenses.filter((item) => item.id !== id);
      saveExpenses(); // 삭제 시에도 저장
      render();
    }

    if (e.target.classList.contains("edit-btn")) {
      const id = parseInt(e.target.dataset.id, 10);
      const item = expenses.find((i) => i.id === id);

      if (item) {
        document.getElementById("type").value = item.type || "지출";
        document.getElementById("title").value = item.title;
        document.getElementById("amount").value = item.amount;
        document.getElementById("category").value = item.category;
        document.getElementById("date").value = item.date;

        isEditing = true;
        editId = id;
        submitBtn.textContent = "수정";
      }
    }
  });

  function render() {
    list.innerHTML = "";
    let totalIncome = 0;
    let totalExpense = 0;

    // 선택된 월에 맞는 데이터만 필터링
    const selectedMonth = monthFilter.value; // "YYYY-MM"
    const filteredExpenses = expenses.filter(exp => exp.date.startsWith(selectedMonth));

    filteredExpenses.forEach((exp) => {
      if (exp.type === "수입") {
        totalIncome += exp.amount;
      } else {
        totalExpense += exp.amount;
      }

      const tr = document.createElement("tr");
      const displayAmount = exp.type === "수입" ? `+${exp.amount.toLocaleString()}` : `-${exp.amount.toLocaleString()}`;
      const typeLabel = exp.type || "지출";

      tr.innerHTML = `
        <td>${exp.user || '-'}</td>
        <td>${typeLabel}</td>
        <td>${exp.title}</td>
        <td style="color: ${exp.type === '수입' ? 'blue' : 'red'}">${displayAmount} 원</td>
        <td>${exp.category}</td>
        <td>${exp.date}</td>
        <td>
          <button class="edit-btn" data-id="${exp.id}">수정</button>
          <button class="delete-btn" data-id="${exp.id}">삭제</button>
        </td>
      `;
      list.appendChild(tr);
    });

    // 대시보드 업데이트
    monthIncomeSpan.textContent = totalIncome.toLocaleString();
    monthExpenseSpan.textContent = totalExpense.toLocaleString();
    monthTotalSpan.textContent = (totalIncome - totalExpense).toLocaleString();
  }
});
