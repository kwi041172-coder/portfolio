/* ===== 1. 요소 선택 & 기준값 ===== */
const header = document.querySelector('.site-header');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const scrollTopBtn = document.querySelector('#scroll-top');
const anchorLinks = document.querySelectorAll('a[href^="#"]');

const HEADER_SCROLL_OFFSET = 60;   // 헤더 배경이 바뀌는 스크롤 위치(px)
const SCROLL_TOP_OFFSET = 300;     // 스크롤 탑 버튼이 나타나는 스크롤 위치(px)

/* ===== 2. 햄버거 메뉴 ===== */
const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    hamburger.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
    hamburger.textContent = isOpen ? '✕' : '☰';
};

hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('active');
    setMenuOpen(!isOpen);
});

/* ===== 3. 부드러운 스크롤 ===== */
anchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        setMenuOpen(false);
    });
});

/* ===== 4. 스크롤 이벤트 ===== */
const handleScroll = () => {
    const scrollY = window.scrollY;

    header.classList.toggle('scrolled', scrollY > HEADER_SCROLL_OFFSET);
    scrollTopBtn.classList.toggle('visible', scrollY > SCROLL_TOP_OFFSET);
};

window.addEventListener('scroll', handleScroll);
handleScroll();   // 새로고침했을 때 이미 스크롤된 위치라도 바로 반영

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ===== 5. 다크 모드 ===== */
const themeToggle = document.querySelector('.theme-toggle');
const THEME_KEY = 'theme';   // 로컬스토리지에 저장할 때 쓰는 이름

// 테마를 화면에 적용하는 함수 (상태 → 렌더링)
const applyTheme = (theme) => {
    const isDark = theme === 'dark';

    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    themeToggle.setAttribute(
        'aria-label',
        isDark ? '라이트 모드로 전환' : '다크 모드로 전환'
    );
};

// 1) 페이지를 열 때: 저장된 값을 읽어서 적용 (없으면 light)
const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

// 2) 버튼 클릭 시: 테마 뒤집기 + 적용 + 저장
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    applyTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
});

/* ===== 6. 스크롤 애니메이션 (Intersection Observer) ===== */
const REVEAL_THRESHOLD = 0.2;   // 요소가 20% 보이면 나타남

const revealTargets = document.querySelectorAll(
    '.section-title, .about-content, .skills-subtitle, .skills-list, .contact-form'
);

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('visible');
        observer.unobserve(entry.target);   // 한 번 나타나면 감시 종료
    });
}, { threshold: REVEAL_THRESHOLD });

revealTargets.forEach((target) => {
    target.classList.add('reveal');
    revealObserver.observe(target);
});

/* ===== 7. 문의 폼 유효성 검사 ===== */
const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');

const FIELDS = ['name', 'email', 'message'];              // 검사할 칸의 id
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;       // 이메일 형식 규칙

// 규칙: 값을 받아 에러 문구를 돌려줌 (문제 없으면 빈 글자)
const validators = {
    name: (value) => (value.trim() === '' ? '이름을 입력해 주세요.' : ''),

    email: (value) => {
        if (value.trim() === '') return '이메일을 입력해 주세요.';
        if (!EMAIL_PATTERN.test(value.trim())) {
            return '올바른 이메일 형식이 아닙니다. (예: example@email.com)';
        }
        return '';
    },

    message: (value) => (value.trim() === '' ? '메시지를 입력해 주세요.' : ''),
};

// 그리기: 에러 문구를 화면에 표시하거나 숨김 (상태 → 렌더링)
const showError = (field, message) => {
    const input = document.querySelector(`#${field}`);
    const errorElement = document.querySelector(`#${field}-error`);
    const hasError = message !== '';

    errorElement.textContent = message;
    input.classList.toggle('error', hasError);
    input.setAttribute('aria-invalid', hasError);
};

// 연결: 한 칸을 검사하고 화면에 반영, 통과 여부를 반환
const validateField = (field) => {
    const input = document.querySelector(`#${field}`);
    const message = validators[field](input.value);

    showError(field, message);
    return message === '';
};

// 제출 이벤트
contactForm.addEventListener('submit', (event) => {
    event.preventDefault();          // 페이지가 새로고침되는 기본 동작 방지
    formSuccess.textContent = '';

    const results = FIELDS.map((field) => validateField(field));

    if (results.includes(false)) {
        const firstInvalidField = FIELDS[results.indexOf(false)];
        document.querySelector(`#${firstInvalidField}`).focus();
        return;
    }

    const userName = document.querySelector('#name').value.trim();
    formSuccess.textContent = `${userName}님, 입력하신 내용이 확인되었습니다. (연습용 폼이라 실제로 전송되지는 않습니다.)`;
    contactForm.reset();
});

// 입력 이벤트: 에러가 있는 칸은 고치는 즉시 다시 검사
FIELDS.forEach((field) => {
    const input = document.querySelector(`#${field}`);

    input.addEventListener('input', () => {
        formSuccess.textContent = '';
        if (input.classList.contains('error')) {
            validateField(field);
        }
    });
});

/* ===== 8. GitHub API 연동 ===== */
const GITHUB_USERNAME = 'kwi041172-coder';
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`;

const projectsContainer = document.querySelector('#projects-container');

// 상태: status는 'loading' | 'success' | 'empty' | 'error' 중 하나
let projectsState = {
    status: 'loading',
    repos: [],
    errorMessage: '',
};

// 상태를 바꾸고 화면을 다시 그리는 함수
const setProjectsState = (newState) => {
    projectsState = { ...projectsState, ...newState };
    renderProjects();
};

// 글자 안의 HTML 특수문자를 안전한 글자로 바꿈
const escapeHtml = (text) =>
    String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

// 저장소 1개 → 카드 HTML 글자
const createCardHtml = (repo) => {
    const {
        name,
        description,
        language,
        html_url: url,
        stargazers_count: stars,
        forks_count: forks,
        updated_at: updatedAt,
    } = repo;

    const updatedDate = new Date(updatedAt).toLocaleDateString('ko-KR');

    return `
    <article class="project-card">
      <h3 class="project-name">
        <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a>
      </h3>
      <p class="project-desc">${escapeHtml(description || '설명이 없는 저장소입니다.')}</p>
      <ul class="project-meta">
        <li>★ ${stars}</li>
        <li>Fork ${forks}</li>
        ${language ? `<li class="project-lang">${escapeHtml(language)}</li>` : ''}
      </ul>
      <p class="project-updated">최근 업데이트: ${updatedDate}</p>
    </article>
  `;
};

// 현재 상태(status)에 맞는 화면을 그림 (상태 → 렌더링)
const renderProjects = () => {
    const { status, repos, errorMessage } = projectsState;

    switch (status) {
        case 'loading':
            projectsContainer.innerHTML = `
        <div class="projects-status" role="status">
          <div class="spinner" aria-hidden="true"></div>
          <p>로딩 중...</p>
        </div>
      `;
            break;

        case 'success':
            projectsContainer.innerHTML = repos.map((repo) => createCardHtml(repo)).join('');
            break;

        case 'empty':
            projectsContainer.innerHTML = `
        <div class="projects-status">
          <p>표시할 프로젝트가 없습니다.</p>
        </div>
      `;
            break;

        case 'error':
            projectsContainer.innerHTML = `
        <div class="projects-status" role="alert">
          <p>프로젝트를 불러올 수 없습니다.</p>
          <p class="status-detail">${escapeHtml(errorMessage)}</p>
          <button type="button" class="btn btn-primary" id="retry-btn">다시 시도</button>
        </div>
      `;
            document.querySelector('#retry-btn').addEventListener('click', fetchRepos);
            break;
    }
};

// GitHub API에서 저장소 목록을 가져옴
const fetchRepos = async () => {
    setProjectsState({ status: 'loading' });

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('GitHub 요청 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.');
            }
            if (response.status === 404) {
                throw new Error('GitHub 사용자를 찾을 수 없습니다. 아이디를 확인해 주세요.');
            }
            throw new Error(`서버에서 오류가 발생했습니다. (코드: ${response.status})`);
        }

        const repos = await response.json();
        const visibleRepos = repos.filter((repo) => !repo.fork);   // 포크한 저장소는 제외

        setProjectsState({
            status: visibleRepos.length === 0 ? 'empty' : 'success',
            repos: visibleRepos,
        });
    } catch (error) {
        const message =
            error instanceof TypeError
                ? '네트워크 연결을 확인해 주세요.'
                : error.message;

        setProjectsState({ status: 'error', errorMessage: message });
    }
};

// 페이지가 열리면 바로 시작
fetchRepos();

/* ===== 9. Hero 타이핑 효과 (보너스) ===== */
const typingTarget = document.querySelector('.hero-subtitle');
const TYPING_SPEED = 70;          // 한 글자가 나타나는 간격(ms)
const TYPING_START_DELAY = 600;   // 첫 글자가 나오기 전 대기 시간(ms)

// 운영체제에서 "동작 줄이기"를 켠 사용자는 효과 없이 바로 보여줌
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const startTyping = () => {
    const text = typingTarget.textContent.trim();

    // 1) 글자마다 <span>으로 감싸서 투명하게 깔아 둠 (자리는 먼저 차지)
    typingTarget.innerHTML = [...text]
        .map((char) => `<span class="typing-char">${escapeHtml(char)}</span>`)
        .join('');

    const chars = typingTarget.querySelectorAll('.typing-char');
    let index = 0;   // 상태: 지금까지 나온 글자 수

    // 2) 글자를 하나씩 나타내고, 다음 글자를 예약
    const typeNextChar = () => {
        if (index > 0) {
            chars[index - 1].classList.remove('is-last');
        }
        chars[index].classList.add('visible', 'is-last');
        index += 1;

        if (index < chars.length) {
            setTimeout(typeNextChar, TYPING_SPEED);
        }
    };

    setTimeout(typeNextChar, TYPING_START_DELAY);
};

if (typingTarget && !prefersReducedMotion) {
    startTyping();
}