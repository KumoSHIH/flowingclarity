<script setup lang="ts">
import type {
  EventDetailContent,
  EventDetailStatus,
} from "#shared/types/eventDetail";
import DetailBreadcrumb from "./DetailBreadcrumb.vue";
import SharedTestimonials from "./SharedTestimonials.vue";

withDefaults(
  defineProps<{
    content?: EventDetailContent;
    status?: EventDetailStatus;
  }>(),
  {
    content: undefined,
    status: "ready",
  },
);

const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <div class="event-detail" :aria-busy="status === 'loading'">
    <DetailBreadcrumb
      class="event-detail__breadcrumb"
      :items="[
        { label: '首頁', to: '/' },
        { label: '近期活動', to: '/events' },
        { label: content?.hero.title ?? '活動內容' },
      ]"
    />

    <div v-if="status === 'loading'" class="event-detail__state" role="status">
      <span class="event-detail__skeleton event-detail__skeleton--title" />
      <span v-for="index in 4" :key="index" class="event-detail__skeleton" />
      <p>正在整理活動內容…</p>
    </div>

    <div v-else-if="status === 'error'" class="event-detail__state">
      <h1 class="type-title-md">活動內容暫時無法載入</h1>
      <p class="type-body">請稍後再試一次；其他頁面仍可正常瀏覽。</p>
      <button type="button" @click="emit('retry')">重新載入</button>
    </div>

    <div
      v-else-if="status === 'not-found' || !content"
      class="event-detail__state"
    >
      <h1 class="type-title-md">找不到這個活動</h1>
      <p class="type-body">活動可能尚未公開、已下架，或網址不正確。</p>
      <NuxtLink to="/events">返回活動列表</NuxtLink>
    </div>

    <template v-else>
      <header class="event-detail__hero">
        <div class="event-detail__hero-copy">
          <h1 class="type-title-xl">{{ content.hero.title }}</h1>
          <p class="event-detail__summary type-lead">
            {{ content.hero.summary }}
          </p>
        </div>
        <figure v-if="content.hero.image" class="event-detail__hero-media">
          <img
            :src="content.hero.image.src"
            :alt="content.hero.image.alt"
            loading="eager"
            decoding="async"
            fetchpriority="high"
            :style="
              content.hero.image.objectPosition
                ? { objectPosition: content.hero.image.objectPosition }
                : undefined
            "
          />
        </figure>
      </header>

      <div class="event-detail__layout">
        <aside class="event-detail__facts" aria-label="活動資訊與報名">
          <div class="event-detail__facts-inner">
            <dl>
              <div
                v-for="fact in content.facts"
                :key="fact.label"
                class="event-detail__fact"
              >
                <dt class="type-label">{{ fact.label }}</dt>
                <dd class="type-lead">
                  <time v-if="fact.dateTime" :datetime="fact.dateTime">{{
                    fact.value
                  }}</time>
                  <span v-else>{{ fact.value }}</span>
                </dd>
              </div>
            </dl>
            <div class="event-detail__action-wrap">
              <a
                v-if="
                  content.registration.status === 'open' &&
                  content.registration.actionUrl
                "
                class="event-detail__action button-primary"
                :href="content.registration.actionUrl"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`${content.registration.actionLabel}（另開新視窗）`"
              >
                <span>{{ content.registration.actionLabel }}</span>
                <svg
                  class="button-primary__icon"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M4 10h11M11 6l4 4-4 4" />
                </svg>
              </a>
              <span
                v-else
                class="event-detail__action event-detail__action--disabled"
              >
                {{ content.registration.actionLabel }}
              </span>
              <small v-if="content.registration.note" class="type-meta">{{
                content.registration.note
              }}</small>
            </div>
          </div>
        </aside>

        <div class="event-detail__content">
          <section class="event-detail__section">
            <h2 class="type-title-md">活動介紹</h2>
            <p class="type-body item-reveal">{{ content.intro }}</p>
          </section>

          <template v-for="block in content.body" :key="block.key">
            <section v-if="block.type === 'text'" class="event-detail__section">
              <h2 class="type-title-md">{{ block.title }}</h2>
              <p
                v-for="paragraph in block.paragraphs"
                :key="paragraph"
                class="type-body item-reveal"
              >
                {{ paragraph }}
              </p>
            </section>

            <section
              v-else-if="block.type === 'facilitator'"
              class="event-detail__section"
            >
              <h2 class="type-title-md">帶領者介紹</h2>
              <p class="event-detail__facilitator-name type-title-sm">
                {{ block.name }}
                <span v-if="block.role" class="type-label">{{
                  block.role
                }}</span>
              </p>
              <p class="type-body item-reveal">{{ block.biography }}</p>
            </section>

            <section
              v-else-if="block.type === 'agenda'"
              class="event-detail__section"
            >
              <h2 class="type-title-md">{{ block.title }}</h2>
              <p class="type-body item-reveal">{{ block.description }}</p>
              <ol class="event-detail__agenda">
                <li
                  v-for="item in block.items"
                  :key="item.key"
                  class="item-reveal"
                >
                  <time
                    v-if="item.dateTime"
                    class="type-label"
                    :datetime="item.dateTime"
                    >{{ item.timeLabel }}</time
                  >
                  <span v-else class="event-detail__agenda-time type-label">{{
                    item.timeLabel
                  }}</span>
                  <div>
                    <h3 class="type-title-sm">{{ item.title }}</h3>
                    <p v-if="item.description" class="type-body">
                      {{ item.description }}
                    </p>
                  </div>
                </li>
              </ol>
            </section>

            <SharedTestimonials
              v-else-if="block.type === 'testimonials'"
              :id="`event-testimonials-${block.key}`"
              :title="block.title"
              :items="block.items"
            />

            <section
              v-else-if="block.type === 'list'"
              class="event-detail__section"
            >
              <h2 class="type-title-md">{{ block.title }}</h2>
              <ul class="event-detail__list type-body">
                <li v-for="item in block.items" :key="item" class="item-reveal">
                  {{ item }}
                </li>
              </ul>
            </section>

            <blockquote
              v-else-if="block.type === 'quote'"
              class="event-detail__quote"
            >
              <p class="type-title-sm">{{ block.text }}</p>
              <cite v-if="block.attribution" class="type-label">{{
                block.attribution
              }}</cite>
            </blockquote>

            <section
              v-else-if="block.type === 'media'"
              class="event-detail__section"
            >
              <h2 v-if="block.title" class="type-title-md">
                {{ block.title }}
              </h2>
              <div
                class="event-detail__media"
                :class="{
                  'event-detail__media--pair': block.items.length === 2,
                }"
              >
                <figure
                  v-for="item in block.items"
                  :key="item.key"
                  class="item-reveal"
                >
                  <img
                    :src="item.image.src"
                    :alt="item.image.alt"
                    loading="lazy"
                    decoding="async"
                    :style="
                      item.image.objectPosition
                        ? { objectPosition: item.image.objectPosition }
                        : undefined
                    "
                  />
                  <figcaption v-if="item.caption" class="type-meta">
                    {{ item.caption }}
                  </figcaption>
                </figure>
              </div>
            </section>
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.event-detail {
  min-height: 70vh;
  color: var(--color-ink);
  background: var(--color-paper);
}

.event-detail__hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 30%);
  align-items: center;
  gap: clamp(48px, 7vw, 110px);
  width: min(100%, var(--detail-hero-max-width));
  min-height: 560px;
  padding: var(--detail-hero-padding-block-start)
    var(--detail-hero-padding-inline) var(--detail-hero-padding-block-end);
  margin: 0 auto;
}

.event-detail__hero:not(:has(.event-detail__hero-media)) {
  grid-template-columns: 1fr;
}

.event-detail__hero-copy {
  min-width: 0;
}
.event-detail__hero h1 {
  max-width: 11em;
  margin: 0;
  text-wrap: balance;
}
.event-detail__summary {
  max-width: 42em;
  margin: 30px 0 0;
  color: #625a51;
  white-space: pre-line;
}
.event-detail__hero-media {
  margin: 0;
}
.event-detail__hero-media img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.event-detail__layout {
  display: grid;
  grid-template-columns: var(--split-layout-rail-width) minmax(0, 1fr);
  width: min(100%, var(--detail-layout-max-width));
  margin: 0 auto;
}
.event-detail__facts {
  background: var(--color-sand);
}
.event-detail__facts-inner {
  position: sticky;
  top: 87px;
}
.event-detail__facts dl {
  margin: 0;
}
.event-detail__fact {
  padding: var(--detail-rail-row-padding);
  border-bottom: 1px solid rgb(56 52 46 / 24%);
}
.event-detail__fact dt {
  margin-bottom: 8px;
  color: #745142;
}
.event-detail__fact dd {
  margin: 0;
}
.event-detail__action-wrap {
  padding: var(--detail-rail-action-padding);
}
.event-detail__action--disabled {
  display: flex;
  min-height: 76px;
  align-items: center;
  padding: 0 28px;
  color: var(--color-warm-white);
  background: var(--color-bark);
  cursor: not-allowed;
}
.event-detail__action-wrap small {
  display: block;
  margin-top: 12px;
  color: #745142;
}

.event-detail__content {
  min-width: 0;
}
.event-detail__section {
  padding: var(--detail-content-padding-block)
    var(--detail-content-padding-inline);
  border-bottom: 1px solid rgb(56 52 46 / 24%);
}
.event-detail__section h2 {
  max-width: 14em;
  margin: 0 0 22px;
}
.event-detail__section > p {
  max-width: 68ch;
  margin: 0;
  color: #625a51;
  white-space: pre-line;
}
.event-detail__section > p + p {
  margin-top: 18px;
}
.event-detail__facilitator-name {
  color: var(--color-ink) !important;
}
.event-detail__facilitator-name span {
  display: block;
  margin-top: 7px;
  color: #745142;
}

.event-detail__agenda {
  padding: 0;
  margin: 38px 0 0;
  list-style: none;
}
.event-detail__agenda li {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 30px;
  padding: 28px 0;
  border-bottom: 1px solid rgb(56 52 46 / 24%);
}
.event-detail__agenda li:last-child {
  border-bottom: 0;
}
.event-detail__agenda time,
.event-detail__agenda-time {
  color: #745142;
}
.event-detail__agenda h3 {
  margin: 0 0 8px;
}
.event-detail__agenda p {
  margin: 0;
  color: #625a51;
}
.event-detail__list {
  max-width: 68ch;
  padding-left: 1.2em;
  margin: 0;
  color: #625a51;
}
.event-detail__quote {
  padding: var(--detail-content-padding-block)
    var(--detail-content-padding-inline);
  margin: 0;
  border-bottom: 1px solid rgb(56 52 46 / 24%);
}
.event-detail__quote p {
  max-width: 28em;
  margin: 0;
}
.event-detail__quote cite {
  display: block;
  margin-top: 20px;
  color: #745142;
  font-style: normal;
}
.event-detail__media {
  display: grid;
  gap: 20px;
}
.event-detail__media--pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.event-detail__media figure {
  margin: 0;
}
.event-detail__media img {
  display: block;
  width: 100%;
  max-height: 640px;
  object-fit: cover;
}
.event-detail__media figcaption {
  margin-top: 10px;
  color: #745142;
}

.event-detail__state {
  display: grid;
  min-height: 64vh;
  place-content: center;
  justify-items: start;
  gap: 18px;
  padding: 80px var(--page-gutter-mobile);
}
.event-detail__state h1 {
  margin: 0;
}
.event-detail__state p {
  max-width: 42em;
  margin: 0;
  color: #625a51;
}
.event-detail__state a,
.event-detail__state button {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  padding: 0 20px;
  color: var(--color-warm-white);
  background: var(--color-bark);
  border: 0;
  text-decoration: none;
}
.event-detail__skeleton {
  width: min(68vw, 620px);
  height: 18px;
  background: var(--color-sand);
  animation: event-detail-pulse 1.4s ease-in-out infinite alternate;
}
.event-detail__skeleton--title {
  width: min(48vw, 420px);
  height: 54px;
}
@keyframes event-detail-pulse {
  to {
    opacity: 0.42;
  }
}

@media (max-width: 1024px) {
  .event-detail__section > p {
    max-width: none;
  }
  .event-detail__layout {
    display: block;
  }
  .event-detail__facts-inner {
    position: static;
    display: grid;
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
  .event-detail__fact:nth-child(odd) {
    border-right: 0;
  }
  .event-detail__action-wrap {
    grid-column: 1 / -1;
  }
}

@media (max-width: 1023px) {
  .event-detail__hero {
    grid-template-columns: 1fr;
    min-height: auto;
  }
  .event-detail__agenda li {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 20px;
  }
}

@media (max-width: 560px) {
  .event-detail__media--pair {
    grid-template-columns: 1fr;
  }
  .event-detail__facts-inner {
    grid-template-columns: 1fr;
  }
  .event-detail__fact:nth-child(odd) {
    border-right: 0;
  }
  .event-detail__action-wrap {
    grid-column: auto;
  }
  .event-detail__fact dd {
    font-size: var(--type-body-size);
  }
  .event-detail__agenda li {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .event-detail__skeleton {
    animation: none;
  }
}
</style>
