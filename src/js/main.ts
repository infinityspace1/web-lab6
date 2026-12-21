import { getJson } from '@/js/api.ts';
import { isCommentList, isPostList, isUserList } from '@/js/guards.ts';
import {
  buildUserDictionary,
  renderPostDetails,
  renderPosts,
  renderStateBanner,
} from '@/js/render.ts';
import type { Post, PostDraft, RequestState, UserDictionary } from '@/js/types.ts';

const API_URL: string = import.meta.env.VITE_API_URL;
const APP_TITLE: string = import.meta.env.VITE_APP_TITLE;

function requireElement<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error(`Обов'язковий елемент не знайдено: ${selector}`);
  }
  return el;
}

const appTitleEl = requireElement<HTMLHeadingElement>('#app-title');
const apiUrlEl = requireElement<HTMLParagraphElement>('#api-url-display');
const reloadBtn = requireElement<HTMLButtonElement>('#reload-btn');
const postForm = requireElement<HTMLFormElement>('#post-form');
const titleInput = requireElement<HTMLInputElement>('#title-input');
const userSelect = requireElement<HTMLSelectElement>('#user-select');
const bodyInput = requireElement<HTMLTextAreaElement>('#body-input');
const formFeedback = requireElement<HTMLSpanElement>('#form-feedback');
const searchInput = requireElement<HTMLInputElement>('#search-input');
const statsLabel = requireElement<HTMLSpanElement>('#stats-label');
const stateBanner = requireElement<HTMLElement>('#state-banner');
const postsList = requireElement<HTMLElement>('#posts-list');
const detailsDialog = requireElement<HTMLDialogElement>('#details-dialog');
const detailsContent = requireElement<HTMLElement>('#details-content');
const closeDialogBtn = requireElement<HTMLButtonElement>('#close-dialog-btn');

appTitleEl.textContent = APP_TITLE;
apiUrlEl.textContent = `API: ${API_URL}`;

let allPosts: Post[] = [];
let usersById: UserDictionary = {};
let nextLocalId = 1000;
let searchTerm = '';

function setState(state: RequestState<readonly Post[]>): void {
  renderStateBanner(stateBanner, state);
  if (state.status === 'ready') {
    allPosts = [...state.data];
    drawFiltered();
  }
}

function drawFiltered(): void {
  const query = searchTerm.trim().toLowerCase();
  const filtered = query
    ? allPosts.filter(
        (post) =>
          post.title.toLowerCase().includes(query) || post.body.toLowerCase().includes(query),
      )
    : allPosts;

  statsLabel.textContent = `Показано: ${filtered.length} з ${allPosts.length}`;
  renderPosts(
    postsList,
    filtered,
    usersById,
    (post) => {
      void openDetails(post);
    },
    handleDelete,
  );
}

async function openDetails(post: Post): Promise<void> {
  const author = usersById[post.userId];
  const result = await getJson(
    `${API_URL}/comments?postId=${post.id}`,
    isCommentList,
  );
  const comments = result.ok ? result.value : [];
  renderPostDetails(detailsContent, post, author, comments);
  detailsDialog.showModal();
}

function handleDelete(id: number): void {
  allPosts = allPosts.filter((post) => post.id !== id);
  drawFiltered();
}

async function loadInitialData(): Promise<void> {
  setState({ status: 'loading' });

  const [usersResult, postsResult] = await Promise.all([
    getJson(`${API_URL}/users`, isUserList),
    getJson(`${API_URL}/posts?_limit=12`, isPostList),
  ]);

  if (!usersResult.ok) {
    setState({ status: 'error', error: usersResult.error });
    return;
  }

  if (!postsResult.ok) {
    setState({ status: 'error', error: postsResult.error });
    return;
  }

  usersById = buildUserDictionary(usersResult.value);
  userSelect.replaceChildren();
  for (const user of usersResult.value) {
    const option = document.createElement('option');
    option.value = String(user.id);
    option.textContent = user.name;
    userSelect.append(option);
  }

  setState({ status: 'ready', data: postsResult.value });
}

postForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  const userId = Number(userSelect.value);

  if (!title || !body || Number.isNaN(userId)) {
    formFeedback.textContent = 'Заповніть усі обовʼязкові поля.';
    return;
  }

  const draft: PostDraft = { title, body, userId };
  const created: Post = { id: nextLocalId++, ...draft };
  allPosts = [created, ...allPosts];
  postForm.reset();
  formFeedback.textContent = 'Запис додано.';
  drawFiltered();
});

searchInput.addEventListener('input', (event: Event) => {
  const field = event.currentTarget as HTMLInputElement;
  searchTerm = field.value;
  drawFiltered();
});

reloadBtn.addEventListener('click', (event: MouseEvent) => {
  event.preventDefault();
  void loadInitialData();
});

closeDialogBtn.addEventListener('click', () => {
  detailsDialog.close();
});

void loadInitialData();
