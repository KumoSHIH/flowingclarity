import { mount } from "@vue/test-utils";
import { defineComponent, ref } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ArticleDetail from "../../app/components/ArticleDetail.vue";
import ArticleDetailPage from "../../app/pages/articles/[slug].vue";
import {
  articleDetailFixture,
  longArticleDetailFixture,
  minimalArticleDetailFixture,
  splitArticleDetailFixture,
} from "../../app/fixtures/articleDetail";

const NuxtLinkStub = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  template: "<a :href=\"typeof to === 'string' ? to : to.path\"><slot /></a>",
});

function mountDetail(content = articleDetailFixture, status = "ready") {
  return mount(ArticleDetail, {
    props: { content, status },
    global: { stubs: { NuxtLink: NuxtLinkStub } },
  });
}

describe("article detail", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 390,
    });
  });

  it("renders the approved hero, ordered body blocks, semantics, and related content", () => {
    const wrapper = mountDetail();

    expect(wrapper.findAll("h1")).toHaveLength(1);
    expect(wrapper.get("h1").text()).toBe(articleDetailFixture.title);
    expect(wrapper.get(".article-hero__panel").classes()).toContain(
      "article-hero__panel--overlay",
    );
    expect(wrapper.findAll(".article-breadcrumb li")).toHaveLength(3);
    expect(
      wrapper.get('.article-breadcrumb [aria-current="page"]').text(),
    ).toBe(articleDetailFixture.title);
    expect(wrapper.findAll(".article-body > *")).toHaveLength(
      articleDetailFixture.body.length,
    );
    expect(wrapper.findAll(".article-section--split")).toHaveLength(2);
    expect(wrapper.find(".article-section--media-end").exists()).toBe(true);
    expect(wrapper.get(".article-wide-image figcaption").text()).toContain(
      "版型驗證",
    );
    expect(wrapper.findAll(".article-related__track > li")).toHaveLength(5);
    expect(wrapper.find(".article-related time").exists()).toBe(false);
    expect(wrapper.findAll("h1")).toHaveLength(1);
  });

  it("moves the related-article track with bounded controls and live feedback without position chrome", async () => {
    const wrapper = mountDetail();
    await wrapper.vm.$nextTick();
    const controls = wrapper.findAll(".article-related__controls button");

    expect(controls).toHaveLength(2);
    expect(wrapper.get('[aria-live="polite"]').text()).toBe("");
    expect(controls[0]!.attributes("disabled")).toBeDefined();
    expect(controls[1]!.attributes("disabled")).toBeUndefined();
    expect(wrapper.find(".article-related__position").exists()).toBe(false);
    expect(wrapper.find(".article-related__progress").exists()).toBe(false);
    await controls[1]!.trigger("click");
    expect(wrapper.get('[aria-live="polite"]').text()).toBe(
      "目前顯示第 2 篇，共 5 篇",
    );
    expect(
      wrapper.get(".article-related__track").attributes("style"),
    ).toContain("translateX");

    await controls[1]!.trigger("click");
    await controls[1]!.trigger("click");
    await controls[1]!.trigger("click");
    expect(controls[1]!.attributes("disabled")).toBeDefined();
  });

  it("drags the full related-article viewport horizontally without hijacking vertical reading", async () => {
    const wrapper = mountDetail();
    await wrapper.vm.$nextTick();
    const viewport = wrapper.get(".article-related__viewport");

    await viewport.trigger("pointerdown", {
      pointerId: 1,
      button: 0,
      clientX: 260,
      clientY: 100,
    });
    await viewport.trigger("pointermove", {
      pointerId: 1,
      clientX: 170,
      clientY: 108,
    });
    expect(wrapper.get(".article-related").classes()).toContain("article-related--dragging");
    expect(wrapper.get(".article-related__track").attributes("style")).toContain("-90px");
    await viewport.trigger("pointerup", {
      pointerId: 1,
      clientX: 170,
      clientY: 108,
    });
    expect(wrapper.get('[aria-live="polite"]').text()).toBe(
      "目前顯示第 2 篇，共 5 篇",
    );
    expect(wrapper.get(".article-related").classes()).not.toContain("article-related--dragging");
    const releaseClick = new MouseEvent("click", { bubbles: true, cancelable: true });
    expect(wrapper.findAll(".article-related__link")[0]!.element.dispatchEvent(releaseClick)).toBe(false);

    await viewport.trigger("pointerdown", {
      pointerId: 2,
      button: 0,
      clientX: 170,
      clientY: 100,
    });
    await viewport.trigger("pointermove", {
      pointerId: 2,
      clientX: 160,
      clientY: 190,
    });
    await viewport.trigger("pointerup", {
      pointerId: 2,
      clientX: 160,
      clientY: 190,
    });
    expect(wrapper.get('[aria-live="polite"]').text()).toBe(
      "目前顯示第 2 篇，共 5 篇",
    );
  });

  it("keeps only visible carousel links in the enhanced tab order and resets for new content", async () => {
    const wrapper = mountDetail();
    await wrapper.vm.$nextTick();
    let links = wrapper.findAll(".article-related__track a");

    expect(links[0]!.attributes("tabindex")).toBeUndefined();
    expect(links[1]!.attributes("tabindex")).toBe("-1");

    await wrapper
      .findAll(".article-related__controls button")[1]!
      .trigger("click");
    expect(wrapper.get('[aria-live="polite"]').text()).toBe(
      "目前顯示第 2 篇，共 5 篇",
    );
    links = wrapper.findAll(".article-related__track a");
    expect(links[0]!.attributes("tabindex")).toBe("-1");
    expect(links[1]!.attributes("tabindex")).toBeUndefined();

    await wrapper.setProps({ content: splitArticleDetailFixture });
    expect(wrapper.get('[aria-live="polite"]').text()).toBe("");
    expect(
      wrapper.get(".article-related__track").attributes("style"),
    ).toContain("translateX(calc(-0");
  });

  it("supports split hero without a cover and omits an empty related section", () => {
    const split = mountDetail(splitArticleDetailFixture);
    expect(split.get(".article-hero__panel").classes()).toContain(
      "article-hero__panel--split",
    );
    expect(split.get(".article-hero__media img").attributes("alt")).toContain(
      "人物臉部",
    );

    const minimal = mountDetail(minimalArticleDetailFixture);
    expect(minimal.get(".article-hero__panel").classes()).toContain(
      "article-hero__panel--without-cover",
    );
    expect(minimal.find(".article-hero__media").exists()).toBe(false);
    expect(minimal.find(".article-related").exists()).toBe(false);
    expect(minimal.findAll(".article-body > *")).toHaveLength(1);
  });

  it("keeps maximum-length fixture content complete", () => {
    const wrapper = mountDetail(longArticleDetailFixture);
    expect(wrapper.get("h1").text()).toBe(longArticleDetailFixture.title);
    expect(wrapper.findAll(".article-meta li")).toHaveLength(8);
    expect(wrapper.findAll(".article-body > section")).toHaveLength(30);
    expect(wrapper.findAll(".article-related__track > li")).toHaveLength(8);
    expect(wrapper.text()).toContain("長文段落 30");
  });

  it("renders an authored blank paragraph as one hidden reading-rhythm spacer", () => {
    const content = structuredClone(articleDetailFixture);
    const section = content.body.find((item) => item.type === "richTextSection");
    if (!section || section.type !== "richTextSection") throw new Error("missing rich text section");
    section.content.splice(1, 0, { key: "blank-line", type: "paragraph", text: "" });
    const wrapper = mountDetail(content);
    const spacer = wrapper.get(".article-rich-text__spacer");
    expect(spacer.element.tagName).toBe("P");
    expect(spacer.attributes("aria-hidden")).toBe("true");
  });

  it("keeps long-form reading content visible without fragment-by-fragment reveal animation", () => {
    const wrapper = mountDetail();

    expect(wrapper.findAll(".article-body .item-reveal")).toHaveLength(0);
    expect(wrapper.findAll(".article-body .section-reveal")).toHaveLength(0);
  });

  it("keeps every plain-text section on the same reading column", () => {
    const wrapper = mountDetail(longArticleDetailFixture);
    const sections = wrapper.findAll(".article-section--text");

    expect(sections).toHaveLength(longArticleDetailFixture.body.length);
  });

  it("opens external rich-text links in a protected new tab while keeping internal links local", () => {
    const content = structuredClone(articleDetailFixture);
    const section = content.body.find((item) => item.type === "richTextSection");
    if (!section || section.type !== "richTextSection") throw new Error("missing rich text section");
    section.content = [{
      key: "links",
      type: "paragraph",
      text: "外部站點站內課程",
      segments: [
        { key: "external", text: "外部站點", href: "https://example.com" },
        { key: "internal", text: "站內課程", href: "/course" },
      ],
    }];

    const wrapper = mountDetail(content);
    expect(wrapper.get('a[href="https://example.com"]').attributes()).toMatchObject({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(wrapper.get('a[href="/course"]').attributes("target")).toBeUndefined();
  });

  it("renders loading, error retry, and not-found states without fixture fallback", async () => {
    const loading = mountDetail(undefined, "loading");
    expect(loading.attributes("aria-busy")).toBe("true");
    expect(loading.text()).toContain("正在整理文章內容");

    const error = mountDetail(undefined, "error");
    await error.get("button").trigger("click");
    expect(error.emitted("retry")).toHaveLength(1);
    expect(error.text()).toContain("文章內容暫時無法載入");

    const missing = mountDetail(undefined, "not-found");
    expect(missing.text()).toContain("找不到這篇文章");
    expect(missing.get(".article-state a").attributes("href")).toBe(
      "/articles",
    );
    expect(missing.findAll("h1")).toHaveLength(1);
  });
});

describe("article detail page", () => {
  const route = {
    params: { slug: "prototype-article-01" },
    path: "/articles/prototype-article-01",
  };
  const head = vi.fn();
  const fetchResponse = ref<unknown>();
  const fetchStatus = ref("success");
  const fetchError = ref<{ statusCode?: number }>();

  beforeEach(() => {
    head.mockReset();
    route.params.slug = "prototype-article-01";
    route.path = "/articles/prototype-article-01";
    fetchResponse.value = { state: "ready", content: articleDetailFixture };
    fetchStatus.value = "success";
    fetchError.value = undefined;
    vi.stubGlobal("useRoute", () => route);
    vi.stubGlobal("useHead", head);
    vi.stubGlobal("useFetch", () => ({
      data: fetchResponse,
      status: fetchStatus,
      error: fetchError,
      refresh: vi.fn(),
    }));
  });

  afterEach(() => vi.unstubAllGlobals());

  function mountPage() {
    return mount(ArticleDetailPage, {
      global: {
        stubs: {
          SiteHeader: {
            props: ["alwaysVisible", "currentPath"],
            template:
              '<header data-site-header :data-current-path="currentPath" />',
          },
          SiteFooter: true,
          SiteFooterUnavailable: true,
          ArticleDetail: {
            props: ["content", "status"],
            template:
              '<div data-detail :data-title="content?.title" :data-status="status" />',
          },
        },
      },
    });
  }

  it("uses the shared shell, API content, and article navigation state", () => {
    const wrapper = mountPage();
    expect(
      wrapper.get("[data-site-header]").attributes("data-current-path"),
    ).toBe("/articles");
    expect(wrapper.get("[data-detail]").attributes("data-status")).toBe(
      "ready",
    );
    expect(wrapper.get("[data-detail]").attributes("data-title")).toBe(
      articleDetailFixture.title,
    );
    expect(head).toHaveBeenCalledOnce();
  });

  it("maps an empty API response to not-found", () => {
    route.params.slug = "missing-article";
    route.path = "/articles/missing-article";
    fetchResponse.value = { state: "empty", content: null };
    const wrapper = mountPage();
    expect(wrapper.get("[data-detail]").attributes("data-status")).toBe(
      "not-found",
    );
    expect(
      wrapper.get("[data-detail]").attributes("data-title"),
    ).toBeUndefined();
  });

  it("maps an HTTP 404 fetch result to not-found and other failures to error", () => {
    fetchResponse.value = undefined;
    fetchStatus.value = "error";
    fetchError.value = { statusCode: 404 };
    expect(mountPage().get("[data-detail]").attributes("data-status")).toBe(
      "not-found",
    );

    fetchError.value = { statusCode: 503 };
    expect(mountPage().get("[data-detail]").attributes("data-status")).toBe(
      "error",
    );
  });
});
