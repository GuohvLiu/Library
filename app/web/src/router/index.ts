import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: () => import("../pages/HomeView.vue"),
  },
  {
    path: "/treasure",
    name: "treasure",
    component: () => import("../pages/HomeView.vue"),
  },
  // 珍藏馆的两级必须先于 /:project，否则会被当成书 id 吃掉
  {
    path: "/treasure/:category",
    name: "treasure-category",
    component: () => import("../pages/CategoryView.vue"),
    props: true,
  },
  {
    path: "/treasure/:category/:resource",
    name: "treasure-resource",
    component: () => import("../pages/ResourceView.vue"),
    props: true,
  },
  {
    path: "/:project",
    name: "book",
    component: () => import("../pages/BookView.vue"),
    props: true,
  },
  {
    path: "/:project/:volume(\\d+)/:chapter(\\d+)",
    name: "chapter",
    component: () => import("../pages/ChapterView.vue"),
    props: true,
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../pages/NotFound.vue"),
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, saved) {
    return saved ?? { top: 0 };
  },
});
