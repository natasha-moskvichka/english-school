export function initAuthRole() {
    return `
    <div class="auth-card">
     <div class="auth-card__header">
     <div class="brand-logo">YourSchool</div>
                <p>Please enter your details to sign in</p>
     </div>
    <form action="" class="login-form" id="auth-form">
    <div class="form-group">
    <input type="email" id="auth-email" placeholder="you@example.com" required autocomplete="email">
    <input type="password" id="auth-password" placeholder="••••••••" required autocomplete="current-password">
    </div>
    
    <div class="form-actions">
        <label class="remember-me">
            <input type="checkbox" id="remember">
            <span>Remember me</span>
        </label>
        <a href="#" class="forgot-link">Forgot password?</a>
    </div>
    <div class="auth-form__message"></div>
    <button type="submit" id="auth-btn" class="btn-submit">Войти</button>
</form>
</div>
    `
}
