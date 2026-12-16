/**
 * Single source of truth for the site-wide Articles catalog:
 * - Navigation dropdown (#ddar) on every page
 * - Articles listing (#articles-list) on /articles/
 * - Homepage featured-article hero slide (#featured-article-slide) on /
 * - "New Article" / "Article" hero tag (.art-tag) on standalone article pages
 *
 * To publish a new article:
 * 1. Move the current entry from `featured` to the top of `recent`.
 * 2. Add the new article object to `featured` with `title`, `author`, `date`,
 *    `href`, `thumb`, `pullQuote`, and `summary`.
 */
(function () {
  const ARTICLES_MENU = {
    featured: [
      {
        title: "Dear Believer, God is NOT going to judge you.",
        author: "Bradford Smith",
        date: "December 2026",
        href: "/articles/no_judgement",
        thumb: "/articles/no_judgement/new-cover.jpg",
        thumbAlt:
          "A lone woman stands before an empty stone throne amid stormy classical ruins",
        coverPosition: "center 45%",
        pullQuote:
          "Jesus drank every drop of God\u2019s wrath for you. No believer will ever drink one drop of God\u2019s wrath.",
        pullQuoteAuthor: "Bradford Smith",
        summary:
          "Bradford Smith confronts the fear of divine condemnation and points believers back to the mercy, grace, and righteousness of Christ.",
      },
    ],
    recent: [
      {
        title: "An Essay on Love and the Bearded One",
        author: "Bradford Smith",
        date: "November 2026",
        href: "/articles/bearded_one",
        thumb: "/articles/bearded_one/cover.jpg",
        thumbAlt: "A bearded instructor addresses soldiers in a classroom",
        coverPosition: "center 35%",
        pullQuote:
          "You\u2019ve got to love your brother! Love is the only thing that will carry you through when things get hard, when things seem impossible!",
        pullQuoteAuthor: "The Bearded One",
        summary:
          "Bradford Smith recalls the intimidating instructor who taught him that love is what carries us through the impossible, then reflects on the Father\u2019s love in Christ.",
      },
      {
        title: "The Blessing of Autism?",
        author: "Bradford Smith",
        date: "September 2026",
        href: "/articles/autismblessing",
        thumb: "/articles/autismblessing/cover.jpg",
        thumbAlt: "The Blessing of Autism? article cover",
      },
      {
        title: "The Theology of a Really Good Tuesday",
        author: "Summer Martin",
        date: "September 2026",
        href: "/articles/theology-really-good-tuesday",
        thumb: "/articles/theology-really-good-tuesday/cover.jpeg",
        thumbAlt: "The Theology of a Really Good Tuesday cover",
      },
      {
        title: "Rest Easy, Christian, There is no Apostasy",
        author: "Bradford Smith",
        date: "August 2026",
        href: "/articles/resteasychristian",
        thumb: "/articles/resteasychristian/hpic.jpg",
        thumbAlt: "Rest Easy, Christian, There is no Apostasy cover",
      },
      {
        title: "Sunday Home Group",
        author: "Narayan Rabindranath",
        date: "August 2026",
        href: "/articles/sunday-home-group",
        thumb: "/articles/sunday-home-group/shm3.jpg",
        thumbAlt: "Sunday Home Group cover",
      },
      {
        title: "Islam is a Wicked Problem",
        author: "Bradford Smith",
        date: "July 2026",
        href: "/articles/islam_wicked_problem",
        thumb: "/wicked-problem-cover.jpg",
      },
      {
        title: "The Forgotten Stewardship",
        author: "Summer Martin",
        date: "July 2026",
        href: "/theforgottenstewardship",
        thumb: "/stewardship-cover.png",
      },
      {
        title: "Not Forgotten. Not Overlooked.",
        author: "Summer Martin",
        date: "2026",
        href: "/articles/notforgotten.notoverlooked",
        articleId: "art-nf",
        thumb: "/nf-img-1.png",
      },
      {
        title: "The Navigators and Other Things That Are Not the Church",
        menuTitle: "The Navigators and Other Things That Are Not \u2026",
        author: "Bradford Smith",
        date: "23 Feb 2026",
        href: "/articles/navigators",
        thumb: "/articles/navigators/cover.webp",
        thumbAlt:
          "The Navigators and Other Things That Are Not the Church cover",
      },
      {
        title: "What makes waiting so hard? Me.",
        author: "Summer Martin",
        date: "30 Jan 2026",
        href: "/articles/waiting",
        thumb: "/articles/waiting/cover.webp",
        thumbAlt: "What makes waiting so hard? Me. cover",
      },
      {
        title: "Vacuuming the Red Carpet - a Paen for the Small Church Pastor",
        menuTitle: "Vacuuming the Red Carpet - a Paen for the Sma\u2026",
        author: "Bradford Smith",
        date: "16 Jan 2026",
        href: "/articles/#vacuuming-the-red-carpet---a-paen-for-th",
        articleId: "vacuuming-the-red-carpet---a-paen-for-th",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1768582418611-WP58PNT0THQBUGPA1D5M/db7bf9b8-2975-4347-917a-102f19f042a0.jpg",
      },
      {
        title:
          "Grace for the Mind: The Christian and Mental Health Treatment",
        menuTitle: "Grace for the Mind: The Christian and Mental \u2026",
        author: "Summer Martin",
        date: "30 Dec 2025",
        href: "/articles/#grace-for-the-mind--the-christian-and-me",
        articleId: "grace-for-the-mind--the-christian-and-me",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1767125279251-IC2UYQCG9YRSXCLQ2T55/How-Substance-Abuse-Affects-Mental-Health-1536x1229.webp",
      },
      {
        title: "What does it mean to \u201csin willfully\u201d? (Hebrews 10:26)",
        menuTitle: "What does it mean to \u201csin willfully\u201d? (Hebrew\u2026",
        author: "Bradford Smith",
        date: "30 Dec 2025",
        href: "/articles/#what-does-it-mean-to--sin-willfully----h",
        articleId: "what-does-it-mean-to--sin-willfully----h",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1767127146640-PMTSZXV5UEXGAZ7TDA60/Soldier+Kneeling.jpg",
      },
      {
        title: "The Church: More Than a Building",
        author: "Jessie Dukes",
        date: "24 Oct 2025",
        href: "/articles/#the-church--more-than-a-building",
        articleId: "the-church--more-than-a-building",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1761319582550-3A6WJ0WCUXCYEGFBI9FM/Picture1.jpg",
      },
      {
        title: "The Burden of Bible Reading",
        author: "Bradford Smith",
        date: "15 Jan 2025",
        href: "/articles/#the-burden-of-bible-reading",
        articleId: "the-burden-of-bible-reading",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1736978611151-9R03WNDSKTTZ2TE1DHIF/Embarkation_of_the_Pilgrims.jpg",
      },
    ],
    archive: [
      {
        title:
          "\u201cIf you love me, you\u2019ll obey me,\u201d - Not a Litmus Test, but a Promise",
        author: "Bradford Smith",
        date: "15 Aug 2024",
        href: "/articles/#if-you-love-me--you-ll-obey-me-----not",
        articleId: "if-you-love-me--you-ll-obey-me-----not",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1721332974445-Z4JZGIGD1NKI60L86NPE/1.jpg",
      },
      {
        title: "To the Christian wrestling with sin and shame\u2026",
        author: "Bradford Smith",
        date: "03 Jul 2024",
        href: "/articles/#to-the-christian-wrestling-with-sin-and",
        articleId: "to-the-christian-wrestling-with-sin-and",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1719788173445-SW0KGFP3VDT0XNU9RIHJ/stormseeker-oXo6IvDnkqc-unsplash.jpg",
      },
      {
        title: "The Red-Letter Bible and the Doctrine of the Trinity",
        author: "Bradford Smith",
        date: "22 May 2024",
        href: "/articles/#the-red-letter-bible-and-the-doctrine-of",
        articleId: "the-red-letter-bible-and-the-doctrine-of",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1716384993891-M48K18YHHHHAGL1ABWWO/444783620_3770799873154718_5944481254166371378_n.jpg",
      },
      {
        title:
          "No Christian, God is Not Going to Judge You For Your Careless Words",
        author: "Bradford Smith",
        date: "05 Apr 2024",
        href: "/articles/#no-christian--god-is-not-going-to-judge",
        articleId: "no-christian--god-is-not-going-to-judge",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1712334448417-J4YTAS2WYET9L664QWGC/Christ_among_the_Pharisees.jpg",
      },
      {
        title: "Why Matthew 7:21-23 is not the Scariest Passage in the Bible",
        author: "Bradford Smith",
        date: "22 Mar 2024",
        href: "/articles/#why-matthew-7-21-23-is-not-the-scariest",
        articleId: "why-matthew-7-21-23-is-not-the-scariest",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1709419853868-IAR7GR0WR6U40L4LC90U/Bloch-SermonOnTheMount.jpg",
      },
      {
        title: "Which Bible Translation Should You Read?",
        author: "Bradford Smith",
        date: "07 Mar 2024",
        href: "/articles/#which-bible-translation-should-you-read",
        articleId: "which-bible-translation-should-you-read",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1709411234441-OT1WK6A1TY47Z3OKBZ97/429812929_3486572858320810_4457482052143370549_n.jpg",
      },
      {
        title: "It\u2019s Okay Not to be Okay, Okay?",
        author: "Summer Martin",
        date: "01 Mar 2024",
        href: "/articles/#it-s-okay-not-to-be-okay--okay",
        articleId: "it-s-okay-not-to-be-okay--okay",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1709260489620-7BX8YJ35LQ7C6YQ47SSK/kelly-sikkema-1hUldA7n5Yw-unsplash.jpg",
      },
      {
        title: "Total Depravity and Why It Matters",
        author: "Bradford Smith",
        date: "18 Jan 2024",
        href: "/articles/#total-depravity-and-why-it-matters",
        articleId: "total-depravity-and-why-it-matters",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1705614947681-QT3I9P8L0SM1LTQESBE2/1.jpg",
      },
      {
        title: "Suffer\u2026to the Glory of God",
        author: "Summer Martin",
        date: "12 Jan 2024",
        href: "/articles/#suffer-to-the-glory-of-god",
        articleId: "suffer-to-the-glory-of-god",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1705018788494-7TKNTA1ETYKND2A5H3TI/L%C3%A9on_Bonnat_-_Job.jpg",
      },
      {
        title: "Yes to Female Deacons\u2014A Comprehensive Study",
        author: "Bradford Smith",
        date: "07 Dec 2023",
        href: "/articles/#yes-to-female-deacons-a-comprehensive-st",
        articleId: "yes-to-female-deacons-a-comprehensive-st",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1701989987698-F4B7UIIIJGRZWNJM4STO/vittore-carpaccio-saint-stephen-is-consecrated-deacon-01-72d15b-1024.jpg",
      },
      {
        title: "You\u2019re Suffering\u2014A Different Look",
        author: "Katie Miller",
        date: "01 Dec 2023",
        href: "/articles/#you-re-suffering-a-different-look",
        articleId: "you-re-suffering-a-different-look",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1701389518563-5GS69PG0N6G0LPACNVNY/adrian-swancar-1v1s1_HFerY-unsplash.jpg",
      },
      {
        title: "Church Hurt\u2014a Pastor\u2019s Wife\u2019s Perspective",
        author: "Ami Smith",
        date: "23 Nov 2023",
        href: "/articles/#church-hurt-a-pastor-s-wife-s-perspectiv",
        articleId: "church-hurt-a-pastor-s-wife-s-perspectiv",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1701389486905-ZDJHJ8C2BOYELNXUU9PK/group1.jpg",
      },
      {
        title: "Israel vs. Hamas\u2014an Effort at Lazy Reductionism",
        author: "Bradford Smith",
        date: "26 Oct 2023",
        href: "/articles/#israel-vs--hamas-an-effort-at-lazy-reduc",
        articleId: "israel-vs--hamas-an-effort-at-lazy-reduc",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1697573229126-QN3NYL4QAY2IFEFIQZPS/Flag_of_Hamas.svg.png",
      },
      {
        title: "Something is Wrong with \u2018What is a Woman?\u2019",
        author: "Bradford Smith",
        date: "07 Sep 2023",
        href: "/articles/#something-is-wrong-with--what-is-a-woman",
        articleId: "something-is-wrong-with--what-is-a-woman",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1694126272560-ZMDUNW7PMZJHFUCNU597/woman1.png",
      },
      {
        title: "The Gospel Famine of Contemporary Christian Music",
        author: "Bradford Smith",
        date: "10 Aug 2023",
        href: "/articles/#the-gospel-famine-of-contemporary-christ",
        articleId: "the-gospel-famine-of-contemporary-christ",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1691695194762-6745NV32QDBUUGBRLIX4/aditya-chinchure-ZhQCZjr9fHo-unsplash.jpg",
      },
      {
        title: "Varying Degrees of Reward in Heaven\u2014Works Smuggled In",
        author: "Bradford Smith",
        date: "28 Jul 2023",
        href: "/articles/#varying-degrees-of-reward-in-heaven-work",
        articleId: "varying-degrees-of-reward-in-heaven-work",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1690502219886-E8AYYN7SI1KUKLE49VI9/davide-cantelli-H3giJcTw__w-unsplash.jpg",
      },
      {
        title: "Revival Fatigue\u2014a Cold Take",
        author: "Bradford Smith",
        date: "07 Jul 2023",
        href: "/articles/#revival-fatigue-a-cold-take",
        articleId: "revival-fatigue-a-cold-take",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1688697568672-Z7G86FPGZ6AXY50GT02W/elisabeth-wales-YFNsPli5o4E-unsplash.jpg",
      },
      {
        title: "Biblical Masculinity is Toxic Masculinity",
        author: "Bradford Smith",
        date: "10 Jun 2023",
        href: "/articles/#biblical-masculinity-is-toxic-masculinit",
        articleId: "biblical-masculinity-is-toxic-masculinit",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1686430220419-MTB12OGIQ5TIJR5QOM81/men2.jpg",
      },
      {
        title: "America and the Slow Death of Godless Democracy",
        author: "Bradford Smith",
        date: "19 May 2023",
        href: "/articles/#america-and-the-slow-death-of-godless-de",
        articleId: "america-and-the-slow-death-of-godless-de",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1684466035609-LGL899SF6SRYO3504C6Q/presidents.jpg",
      },
      {
        title: "The Three Layers of Biblical Discipleship",
        author: "Bradford Smith",
        date: "23 Mar 2023",
        href: "/articles/#the-three-layers-of-biblical-discipleshi",
        articleId: "the-three-layers-of-biblical-discipleshi",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1679613759903-SK3OCF3Y4GALJCVXYZ2C/Presentation1.jpg",
      },
      {
        title: "Why the End of War Hurts but Doesn\u2019t Have to",
        author: "Bradford Smith",
        date: "10 Mar 2023",
        href: "/articles/#why-the-end-of-war-hurts-but-doesn-t-hav",
        articleId: "why-the-end-of-war-hurts-but-doesn-t-hav",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1678417836085-HF1CNIIPHBCSUDHTHXRY/U.S._Army_Rangers%2C_assigned_to_2nd_Battalion%2C_75th_Ranger_Regiment%2C_prepare_for_extraction_on_Fort_Hunter_Liggett%2C_California%2C_Jan._30%2C_2014.jpg",
      },
      {
        title:
          "Global Gospel Proclamation and the Olivet Discourse (Matthew 24:14)",
        author: "Bradford Smith",
        date: "24 Feb 2023",
        href: "/articles/#global-gospel-proclamation-and-the-olive",
        articleId: "global-gospel-proclamation-and-the-olive",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1677204633280-BXEFDIMUQI61NXDNGXZK/800px-Crucifixion_of_Saint_Peter-Caravaggio_%28c.1600%29.jpg",
      },
      {
        title: "The Olivet Discourse and a Study in Context (Matthew 24)",
        author: "Bradford Smith",
        date: "01 Feb 2023",
        href: "/articles/#the-olivet-discourse-and-a-study-in-cont",
        articleId: "the-olivet-discourse-and-a-study-in-cont",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1675284263004-5YJLS3UUIKPEV74T6TKK/John_Martin_-_The_Last_Judgement_-_Google_Art_Project.jpg",
      },
      {
        title: "God, I Hate Marijuana",
        author: "Bradford Smith",
        date: "27 Jan 2023",
        href: "/articles/#god--i-hate-marijuana",
        articleId: "god--i-hate-marijuana",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1674774094168-RXURKSQXB232VZ3QRXF4/ahmed-zayan-1svWCsnnrT8-unsplash.jpg",
      },
      {
        title: "The Gaiety of Men Loving Men",
        author: "Bradford Smith",
        date: "12 Jan 2023",
        href: "/articles/#the-gaiety-of-men-loving-men",
        articleId: "the-gaiety-of-men-loving-men",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1673390782812-9EJJEU1DPVOSMI4XWM5C/soldier.jpg",
      },
      {
        title: "Why You Won\u2019t Keep Your Resolutions",
        author: "Bradford Smith",
        date: "30 Dec 2022",
        href: "/articles/#why-you-won-t-keep-your-resolutions",
        articleId: "why-you-won-t-keep-your-resolutions",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1672257613153-2DMXWIGGKWYWR9ACZ04F/alex-mccarthy-a6FHROHuQ9o-unsplash.jpg",
      },
      {
        title: "Youth Ministry Isn\u2019t Working",
        author: "Bradford Smith",
        date: "15 Nov 2022",
        href: "/articles/#youth-ministry-isn-t-working",
        articleId: "youth-ministry-isn-t-working",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1668030202927-F519B556C1UM1IL86HIW/jesus-loves-austin-3HNDwFKDFeA-unsplash+%281%29.jpg",
      },
      {
        title: "Church Hurt\u2014the Worst Kind of Hurt",
        author: "Bradford Smith",
        date: "21 Jul 2022",
        href: "/articles/#church-hurt-the-worst-kind-of-hurt",
        articleId: "church-hurt-the-worst-kind-of-hurt",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1658439452999-1KBLKG5UH52W3CUH6CUT/church+hurt+cover.jpg",
      },
      {
        title: "The Good Dude\u2026the Worst Kind of Dude",
        author: "Bradford Smith",
        date: "21 Jul 2022",
        href: "/articles/#the-good-dude-the-worst-kind-of-dude",
        articleId: "the-good-dude-the-worst-kind-of-dude",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1658376583720-EE430U4O246UYDFJCSEG/good+dude+cover.jpg",
      },
      {
        title: "The Power of a Godly Father",
        author: "Bradford Smith",
        date: "28 May 2019",
        href: "/articles/#the-power-of-a-godly-father",
        articleId: "the-power-of-a-godly-father",
        thumb:
          "https://images.squarespace-cdn.com/content/v1/61a5330be0560757006d218c/1658376348176-MMMTR140SMHC22IXKE47/6.jpg",
      },
    ],
  };

  window.ARTICLES_MENU = ARTICLES_MENU;

  function normalizePath(value) {
    if (!value) return "";
    var clean = String(value).split("#")[0].split("?")[0];
    clean = clean.replace(/\/index\.html$/i, "");
    if (clean.length > 1) {
      clean = clean.replace(/\/+$/, "");
    }
    return clean;
  }

  function attachArticleClick(link, item) {
    if (!item.articleId) return;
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
    textWrap.appendChild(
      document.createTextNode((item.menuTitle || item.title) + " "),
    );

    if (item.author) {
      const author = document.createElement("span");
      author.className = "da";
      author.textContent = "\u2014 " + item.author;
      textWrap.appendChild(author);
    }

    link.appendChild(textWrap);
    attachArticleClick(link, item);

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

  function createArticleCard(item, isFeatured) {
    const link = document.createElement("a");
    link.className = "ar";
    link.href = item.href;
    link.style.cssText =
      "cursor:pointer;text-decoration:none;color:inherit";

    const imgWrap = document.createElement("div");
    imgWrap.className = "ar-img";

    if (item.thumb) {
      const img = document.createElement("img");
      img.src = item.thumb;
      img.alt = item.thumbAlt || "";
      if (!isFeatured) {
        img.loading = "lazy";
      }
      img.style.cssText =
        "width:100%;height:100%;object-fit:cover;display:block";
      imgWrap.appendChild(img);
    }

    link.appendChild(imgWrap);

    const body = document.createElement("div");

    const title = document.createElement("span");
    title.className = "atit";
    if (isFeatured) {
      title.style.color = "var(--gold)";
    }
    title.textContent = item.title;
    body.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "amet";
    if (item.author) {
      const authorEl = document.createElement("b");
      authorEl.textContent = item.author;
      meta.appendChild(authorEl);
    }
    if (item.date) {
      meta.appendChild(
        document.createTextNode(
          (item.author ? " \u00B7 " : "") + item.date,
        ),
      );
    }
    body.appendChild(meta);

    link.appendChild(body);
    attachArticleClick(link, item);

    return link;
  }

  function renderArticlesList() {
    const container = document.getElementById("articles-list");
    if (!container) return;

    const frag = document.createDocumentFragment();

    if (ARTICLES_MENU.featured && ARTICLES_MENU.featured.length > 0) {
      const newHeading = document.createElement("div");
      newHeading.className = "as";
      newHeading.textContent = "\u2726 New";
      frag.appendChild(newHeading);

      ARTICLES_MENU.featured.forEach(function (item) {
        frag.appendChild(createArticleCard(item, true));
      });
    }

    const otherArticles = [].concat(
      ARTICLES_MENU.recent || [],
      ARTICLES_MENU.archive || [],
    );

    if (otherArticles.length > 0) {
      const listHeading = document.createElement("div");
      listHeading.className = "as";
      listHeading.textContent = "Articles";
      frag.appendChild(listHeading);

      otherArticles.forEach(function (item) {
        frag.appendChild(createArticleCard(item, false));
      });
    }

    container.innerHTML = "";
    container.appendChild(frag);
  }

  function renderFeaturedSlide() {
    const slide = document.getElementById("featured-article-slide");
    if (!slide) return;

    const item =
      (ARTICLES_MENU.featured && ARTICLES_MENU.featured[0]) ||
      (ARTICLES_MENU.recent && ARTICLES_MENU.recent[0]);
    if (!item) return;

    slide.onclick = function () {
      window.location.href = item.href;
    };

    const frag = document.createDocumentFragment();

    const bg = document.createElement("div");
    bg.style.cssText =
      "position:absolute;inset:0;background-size:cover;background-position:" +
      (item.coverPosition || "center 45%");
    if (item.thumb) {
      bg.style.backgroundImage = "url('" + item.thumb + "')";
    }
    frag.appendChild(bg);

    const veil = document.createElement("div");
    veil.style.cssText =
      "position:absolute;inset:0;background:linear-gradient(to right,rgba(4,2,8,0.93) 0%,rgba(4,2,8,0.74) 40%,rgba(4,2,8,0.28) 66%,rgba(4,2,8,0.08) 100%)";
    frag.appendChild(veil);

    const bottomFade = document.createElement("div");
    bottomFade.style.cssText =
      "position:absolute;inset:0;background:linear-gradient(to top,rgba(4,2,8,0.70) 0%,rgba(4,2,8,0) 42%)";
    frag.appendChild(bottomFade);

    const accentLine = document.createElement("div");
    accentLine.style.cssText =
      "position:absolute;left:3.8rem;top:0;bottom:0;width:2px;background:linear-gradient(to bottom,transparent,rgba(212,175,55,0.6) 25%,rgba(212,175,55,0.6) 75%,transparent)";
    frag.appendChild(accentLine);

    const body = document.createElement("div");
    body.className = "cslide-body";
    body.style.cssText = "padding:0 4rem 0 4.8rem;max-width:620px";

    const tag = document.createElement("div");
    tag.className = "cslide-tag";
    tag.style.marginBottom = ".9rem";
    tag.textContent = item.author
      ? "New Article \u00A0\u00B7\u00A0 " + item.author
      : "New Article";
    body.appendChild(tag);

    const title = document.createElement("div");
    title.className = "cslide-title";
    title.style.cssText =
      "font-size:clamp(1.5rem,3.4vw,2.5rem);margin-bottom:.85rem;line-height:1.2";
    title.textContent = item.title;
    body.appendChild(title);

    if (item.pullQuote) {
      const quoteWrap = document.createElement("div");
      quoteWrap.style.cssText =
        "border-left:2px solid var(--gold);padding-left:1rem;margin-bottom:1.3rem";

      const quoteText = document.createElement("p");
      quoteText.style.cssText =
        "font-family:'Inter',sans-serif;font-size:clamp(1.05rem,2.2vw,1.32rem);font-weight:500;color:rgba(255,255,255,0.93);line-height:1.55;margin:0 0 .3rem";
      quoteText.textContent = "\u201C" + item.pullQuote + "\u201D";
      quoteWrap.appendChild(quoteText);

      const quoteAuthor = item.pullQuoteAuthor || item.author;
      if (quoteAuthor) {
        const cite = document.createElement("span");
        cite.style.cssText =
          "font-size:.72rem;color:var(--gold);letter-spacing:.1em;text-transform:uppercase";
        cite.textContent = quoteAuthor;
        quoteWrap.appendChild(cite);
      }

      body.appendChild(quoteWrap);
    }

    if (item.summary) {
      const summary = document.createElement("p");
      summary.style.cssText =
        "font-size:.92rem;color:rgba(255,255,255,0.68);line-height:1.6;margin-bottom:1.4rem;max-width:460px";
      summary.textContent = item.summary;
      body.appendChild(summary);
    }

    const cta = document.createElement("span");
    cta.className = "cslide-cta";
    cta.style.cssText =
      "font-size:.88rem;padding:.65rem 1.6rem;box-shadow:0 0 20px rgba(212,175,55,0.4)";
    cta.textContent = (item.ctaLabel || "Read the Full Article") + " \u00A0\u2192";
    body.appendChild(cta);

    frag.appendChild(body);

    slide.innerHTML = "";
    slide.appendChild(frag);
  }

  function syncArticlePageTag() {
    const tagEl = document.querySelector(".art-tag");
    if (!tagEl || !window.location) return;

    const currentPath = normalizePath(window.location.pathname);
    const featuredItems = ARTICLES_MENU.featured || [];
    const featuredMatch = featuredItems.find(function (item) {
      return normalizePath(item.href) === currentPath;
    });

    if (featuredMatch) {
      tagEl.textContent = featuredMatch.author
        ? "New Article \u00A0\u00B7\u00A0 " + featuredMatch.author
        : "New Article";
      return;
    }

    const olderItems = [].concat(
      ARTICLES_MENU.recent || [],
      ARTICLES_MENU.archive || [],
    );
    const olderMatch = olderItems.find(function (item) {
      return normalizePath(item.href) === currentPath;
    });

    if (olderMatch) {
      tagEl.textContent = olderMatch.author
        ? "Article \u00A0\u00B7\u00A0 " + olderMatch.author
        : "Article";
    } else if (/^\s*New\s+Article\b/i.test(tagEl.textContent || "")) {
      tagEl.textContent = tagEl.textContent.replace(
        /^\s*New\s+Article\b/i,
        "Article",
      );
    }
  }

  function initArticles() {
    renderArticlesMenu();
    renderArticlesList();
    renderFeaturedSlide();
    syncArticlePageTag();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initArticles);
  } else {
    initArticles();
  }
})();
