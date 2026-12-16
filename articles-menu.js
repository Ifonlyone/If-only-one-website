/**
 * Single source of truth for the site-wide Articles navigation dropdown (#ddar).
 *
 * To publish a new article:
 * 1. Move the current entry from `featured` to the top of `recent`.
 * 2. Add the new article object to `featured` (shown under "✦ New" on every page).
 */
(function () {
  const ARTICLES_MENU = {
    featured: [
      {
        title: "Dear Believer, God is NOT going to judge you.",
        author: "Bradford Smith",
        href: "/articles/no_judgement",
        thumb: "/articles/no_judgement/new-cover.jpg",
      },
    ],
    recent: [
      {
        title: "An Essay on Love and the Bearded One",
        author: "Bradford Smith",
        href: "/articles/bearded_one",
        thumb: "/articles/bearded_one/cover.jpg",
      },
      {
        title: "The Blessing of Autism?",
        author: "Bradford Smith",
        href: "/articles/autismblessing",
        thumb: "/articles/autismblessing/cover.jpg",
      },
      {
        title: "The Theology of a Really Good Tuesday",
        author: "Summer Martin",
        href: "/articles/theology-really-good-tuesday",
        thumb: "/articles/theology-really-good-tuesday/cover.jpeg",
      },
      {
        title: "Rest Easy, Christian, There is no Apostasy",
        author: "Bradford Smith",
        href: "/articles/resteasychristian",
        thumb: "/articles/resteasychristian/hpic.jpg",
      },
      {
        title: "Sunday Home Group",
        author: "Narayan Rabindranath",
        href: "/articles/sunday-home-group",
        thumb: "/articles/sunday-home-group/shm3.jpg",
      },
      {
        title: "Islam is a Wicked Problem",
        author: "Bradford Smith",
        href: "/articles/islam_wicked_problem",
        thumb: "/wicked-problem-cover.jpg",
      },
      {
        title: "The Forgotten Stewardship",
        author: "Summer Martin",
        href: "/theforgottenstewardship",
        thumb: "/stewardship-cover.png",
      },
      {
        title: "Not Forgotten. Not Overlooked.",
        author: "Summer Martin",
        href: "/articles/notforgotten.notoverlooked",
        articleId: "art-nf",
        thumb: "/nf-img-1.png",
      },
      {
        title: "The Navigators and Other Things That Are Not …",
        author: "Bradford Smith",
        href: "/articles/navigators",
        thumb: "/articles/navigators/cover.webp",
      },
      {
        title: "What makes waiting so hard? Me.",
        author: "Summer Martin",
        href: "/articles/#what-makes-waiting-so-hard--me",
        articleId: "what-makes-waiting-so-hard--me",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1769794341346-A73V5LY93JNI9NET0QFZ/Picture1.png",
      },
      {
        title: "Vacuuming the Red Carpet - a Paen for the Sma…",
        author: "Bradford Smith",
        href: "/articles/#vacuuming-the-red-carpet---a-paen-for-th",
        articleId: "vacuuming-the-red-carpet---a-paen-for-th",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1768582418611-WP58PNT0THQBUGPA1D5M/db7bf9b8-2975-4347-917a-102f19f042a0.jpg",
      },
      {
        title: "Grace for the Mind: The Christian and Mental …",
        author: "Summer Martin",
        href: "/articles/#grace-for-the-mind--the-christian-and-me",
        articleId: "grace-for-the-mind--the-christian-and-me",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1767125279251-IC2UYQCG9YRSXCLQ2T55/How-Substance-Abuse-Affects-Mental-Health-1536x1229.webp",
      },
      {
        title: "What does it mean to \u201csin willfully\u201d? (Hebrew…",
        author: "Bradford Smith",
        href: "/articles/#what-does-it-mean-to--sin-willfully----h",
        articleId: "what-does-it-mean-to--sin-willfully----h",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1767127146640-PMTSZXV5UEXGAZ7TDA60/Soldier+Kneeling.jpg",
      },
      {
        title: "The Church: More Than a Building",
        author: "Jessie Dukes",
        href: "/articles/#the-church--more-than-a-building",
        articleId: "the-church--more-than-a-building",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1761319582550-3A6WJ0WCUXCYEGFBI9FM/Picture1.jpg",
      },
      {
        title: "The Burden of Bible Reading",
        author: "Bradford Smith",
        href: "/articles/#the-burden-of-bible-reading",
        articleId: "the-burden-of-bible-reading",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1736978611151-9R03WNDSKTTZ2TE1DHIF/Embarkation_of_the_Pilgrims.jpg",
      },
    ],
  };

  window.ARTICLES_MENU = ARTICLES_MENU;

  function createMenuItem(item, isHighlighted) {
    const link = document.createElement("a");
    link.className = isHighlighted ? "di di-item hl" : "di di-item";
    link.href = item.href;

    if (item.thumb) {
      const img = document.createElement("img");
      img.className = "di-thumb";
      img.src = item.thumb;
      img.alt = "";
      img.loading = "lazy";
      link.appendChild(img);
    }

    const textWrap = document.createElement("span");
    textWrap.className = "di-text";
    textWrap.appendChild(document.createTextNode(item.title + " "));

    if (item.author) {
      const author = document.createElement("span");
      author.className = "da";
      author.textContent = "\u2014 " + item.author;
      textWrap.appendChild(author);
    }

    link.appendChild(textWrap);

    if (item.articleId) {
      link.addEventListener("click", function (e) {
        if (
          typeof window.go === "function" &&
          document.getElementById("pg-" + item.articleId)
        ) {
          e.preventDefault();
          window.go(item.articleId);
        }
      });
    }

    return link;
  }

  function renderArticlesMenu() {
    const menu = document.getElementById("ddar");
    if (!menu) return;

    const frag = document.createDocumentFragment();

    if (ARTICLES_MENU.featured && ARTICLES_MENU.featured.length > 0) {
      const newLabel = document.createElement("div");
      newLabel.className = "dl";
      newLabel.textContent = "\u2726 New";
      frag.appendChild(newLabel);

      ARTICLES_MENU.featured.forEach(function (item) {
        frag.appendChild(createMenuItem(item, true));
      });
    }

    if (ARTICLES_MENU.recent && ARTICLES_MENU.recent.length > 0) {
      const recentLabel = document.createElement("div");
      recentLabel.className = "dl";
      recentLabel.textContent = "Recent";
      frag.appendChild(recentLabel);

      ARTICLES_MENU.recent.forEach(function (item) {
        frag.appendChild(createMenuItem(item, false));
      });
    }

    const footer = document.createElement("div");
    footer.className = "dm-footer";
    const viewAll = document.createElement("a");
    viewAll.className = "di";
    viewAll.href = "/articles/";
    viewAll.textContent = "View all articles \u2192";
    footer.appendChild(viewAll);
    frag.appendChild(footer);

    menu.innerHTML = "";
    menu.appendChild(frag);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderArticlesMenu);
  } else {
    renderArticlesMenu();
  }
})();
