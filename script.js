// 當前頁面
let currentPage = 1;
const totalPages = 2;

// 表單驗證
function validatePage(pageNum) {
    const page = document.getElementById(`page${pageNum}`);
    const requiredFields = page.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (field.type === 'checkbox') {
            const checkboxGroup = field.closest('.checkbox-group');
            const checkboxes = checkboxGroup.querySelectorAll(`input[name="${field.name}"]`);
            const checked = Array.from(checkboxes).some(cb => cb.checked);
            
            if (!checked) {
                isValid = false;
                checkboxGroup.style.border = '2px solid #ff6b9d';
                checkboxGroup.style.borderRadius = '10px';
                checkboxGroup.style.padding = '10px';
                setTimeout(() => {
                    checkboxGroup.style.border = '';
                    checkboxGroup.style.padding = '';
                }, 3000);
            }
        } else {
            if (!field.value.trim()) {
                isValid = false;
                field.style.borderColor = '#ff6b9d';
                setTimeout(() => {
                    field.style.borderColor = '';
                }, 3000);
            }
        }
    });

    return isValid;
}

// 下一頁
function nextPage() {
    if (validatePage(currentPage)) {
        if (currentPage < totalPages) {
            document.getElementById(`page${currentPage}`).classList.remove('active');
            currentPage++;
            document.getElementById(`page${currentPage}`).classList.add('active');
            updateProgress();
        }
    } else {
        showError('請填寫所有必填欄位');
    }
}

// 上一頁
function prevPage() {
    if (currentPage > 1) {
        document.getElementById(`page${currentPage}`).classList.remove('active');
        currentPage--;
        document.getElementById(`page${currentPage}`).classList.add('active');
        updateProgress();
    }
}

// 更新進度條
function updateProgress() {
    const progress = (currentPage / totalPages) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
    document.getElementById('currentPage').textContent = currentPage;
}

// 收集表單數據
function collectFormData() {
    const formData = {
        // 第一頁資料
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        gender: document.getElementById('gender').value,
        age: document.getElementById('age').value,
        transportation: document.getElementById('transportation').value,
        interest: document.getElementById('interest').value.trim(),
        feedback: document.getElementById('feedback').value.trim(),
        
        // 第二頁資料（多選）
        food: getCheckedValues('food'),
        drink: getCheckedValues('drink'),
        stay: getCheckedValues('stay'),
        travel: getCheckedValues('travel'),
        
        // 時間戳記
        timestamp: new Date().toISOString()
    };

    return formData;
}

// 獲取複選框的值
function getCheckedValues(name) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value).join(', ') || '';
}

// 顯示錯誤訊息
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    errorText.textContent = message;
    errorMessage.classList.add('active');
    
    setTimeout(() => {
        errorMessage.classList.remove('active');
    }, 3000);
}

// 顯示成功訊息
function showSuccess() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.add('active');
    
    // 3秒後重新載入頁面
    setTimeout(() => {
        location.reload();
    }, 3000);
}

// 提交表單
async function submitForm(event) {
    event.preventDefault();
    
    // 驗證第二頁
    if (!validatePage(2)) {
        showError('請填寫所有必填欄位');
        return;
    }

    const formData = collectFormData();
    const submitButton = event.target.querySelector('.btn-submit') || event.target;
    
    // 顯示載入狀態
    submitButton.classList.add('loading');
    submitButton.disabled = true;
    submitButton.textContent = '提交中...';

    try {
        // 替換為您的 Google Apps Script Web App URL
        const scriptURL = 'https://script.google.com/macros/s/AKfycbwMn2BgYof2L6ftx7xh6NfWeyDNqx9QerJ1j_d5B3XX7VyFhhfrA7SAxgvFt08kyoJE/exec';
        
        const response = await fetch(scriptURL, {
            method: 'POST',
            mode: 'no-cors', // Google Apps Script 需要 no-cors 模式
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        // 由於使用 no-cors，無法檢查 response.status
        // 但我們假設提交成功
        showSuccess();
        
    } catch (error) {
        console.error('Error:', error);
        showError('提交失敗，請稍後再試');
        submitButton.classList.remove('loading');
        submitButton.disabled = false;
        submitButton.textContent = '提交問卷';
    }
}

// 表單提交事件
document.getElementById('surveyForm').addEventListener('submit', submitForm);

// 初始化進度條
updateProgress();

// 添加表單欄位驗證提示
document.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', function() {
        if (this.hasAttribute('required') && !this.value.trim()) {
            this.style.borderColor = '#ff6b9d';
        } else {
            this.style.borderColor = '';
        }
    });
    
    field.addEventListener('input', function() {
        if (this.style.borderColor === 'rgb(255, 107, 157)') {
            this.style.borderColor = '';
        }
    });
});
