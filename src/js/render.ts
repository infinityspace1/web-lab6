import type { CommentItem, Post, RequestState, User, UserDictionary } from '@/js/types.ts';

export function buildUserDictionary(users: readonly User[]): UserDictionary {
  const dict: UserDictionary = {};
  for (const user of users) {
    dict[user.id] = user;
  }
  return dict;
}

export function renderStateBanner(
  banner: HTMLElement,
  state: RequestState<readonly Post[]>,
): void {
  switch (state.status) {
    case 'idle':
      banner.hidden = true;
      banner.className = 'state-banner';
      banner.textContent = '';
      return;
    case 'loading':
      banner.hidden = false;
      banner.className = 'state-banner';
      banner.textContent = 'Завантаження даних...';
      return;
    case 'ready':
      banner.hidden = true;
      banner.className = 'state-banner';
      banner.textContent = '';
      return;
    case 'error':
      banner.hidden = false;
      banner.className = 'state-banner error';
      banner.textContent = `Помилка [${state.error.kind}]: ${state.error.message}`;
      return;
    default: {
      const exhaustive: never = state;
      return exhaustive;
    }
  }
}

export function renderPosts(
  container: HTMLElement,
  posts: readonly Post[],
  usersById: UserDictionary,
  onDetails: (post: Post) => void,
  onDelete: (id: number) => void,
): void {
  container.replaceChildren();

  for (const post of posts) {
    const card = document.createElement('article');
    card.className = 'post-card';

    const author = usersById[post.userId];
    const title = document.createElement('h3');
    title.textContent = post.title;

    const meta = document.createElement('div');
    meta.className = 'post-meta';
    meta.textContent = `Автор: ${author ? author.name : `ID #${post.userId}`}`;

    const body = document.createElement('p');
    body.textContent = post.body;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn btn-secondary';
    detailsBtn.textContent = 'Детальніше';
    detailsBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation();
      onDetails(post);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Видалити';
    deleteBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation();
      onDelete(post.id);
    });

    actions.append(detailsBtn, deleteBtn);
    card.append(title, meta, body, actions);
    container.append(card);
  }
}

export function renderPostDetails(
  container: HTMLElement,
  post: Post,
  author: User | undefined,
  comments: readonly CommentItem[],
): void {
  container.replaceChildren();

  const heading = document.createElement('h2');
  heading.textContent = post.title;

  const authorLine = document.createElement('p');
  authorLine.className = 'post-meta';
  authorLine.textContent = author
    ? `Автор: ${author.name} (${author.email})`
    : `Автор ID: ${post.userId}`;

  const body = document.createElement('p');
  body.textContent = post.body;

  const commentsHeading = document.createElement('h3');
  commentsHeading.textContent = `Коментарі (${comments.length})`;

  const list = document.createElement('ul');
  for (const comment of comments) {
    const li = document.createElement('li');
    li.textContent = `${comment.email}: ${comment.body}`;
    list.append(li);
  }

  container.append(heading, authorLine, body, commentsHeading, list);
}
