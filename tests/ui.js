const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  for (let engine of process.env.WEBKIT_ONLY ? [webkit] : [chromium, webkit]) {
    let browser = await engine.launch(
      engine === webkit ? { executablePath: process.env.WEBKIT_BIN } : {}
    );
    try {
      let c = await browser.newContext({
          viewport: { width: 1024, height: 768 }
        }),
        p = await c.newPage(),
        errors = [];
      p.setDefaultTimeout(8000);
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.error(e);
      });
      p.on("dialog", (d) => d.accept());
      await p.goto(process.env.URL || "http://127.0.0.1:8413/");
      await p.waitForFunction(() =>
        document.querySelector("#offline").textContent.includes("Disponible")
      );
      await p.screenshot({ path: "/tmp/" + engine.name() + ".png" });
      console.log(
        engine.name(),
        await p.evaluate(() => document.body.scrollHeight)
      );
      assert(
        await p.evaluate(
          () =>
            document.body.scrollHeight <= 768 &&
            document.querySelector("#start").getBoundingClientRect().bottom <=
              768
        )
      );
      for (const [width, height] of [
        [390, 844],
        [768, 1024],
        [1024, 768]
      ]) {
        await p.setViewportSize({ width, height });
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth
          )
        );
      }
      assert.equal(await p.locator("canvas").count(), 1);
      assert.equal(await p.locator("input").count(), 0);
      assert(await p.isDisabled("#start"));
      await p.click("#settings");
      await p.click("#mode");
      await p.waitForSelector("#demo:not(:empty)");
      await p.click("#settings");
      await p.getByText("Affichage et son", { exact: true }).click();
      await p.fill("#f-timeA", "1.5");
      await p.click("#save");
      await c.setOffline(true);
      await p.evaluate(() => {
        document.querySelector("#pay").click();
        document.querySelector("#pay").click();
      });
      await p.reload();
      assert(await p.isEnabled("#start"));
      await p.evaluate(() => {
        document.querySelector("#start").click();
        document.querySelector("#start").click();
      });
      await p.waitForFunction(
        () =>
          parseFloat(
            document.querySelector("#wheel").style.transform.slice(7)
          ) > 0
      );
      const saved = await p.evaluate(() =>
        JSON.parse(localStorage.getItem(db.key))
      );
      assert(saved.pending && !saved.paid && saved.log.length === 1);
      await p.reload();
      await p.waitForSelector("#next");
      assert.deepEqual(await p.evaluate(() => db.state), saved);
      await p.click("#next");
      assert(await p.isDisabled("#start"));
      await p.click("#settings");
      assert(await p.isDisabled("#f-price"));
      assert(await p.isDisabled("#f-total"));
      await p.getByText("Sauvegardes et réinitialisation").click();
      await p.click("#session");
      const backup = await p.inputValue("#copy");
      await p.click("#return");
      await p.getByText("Sauvegardes et réinitialisation").click();
      await p.click("#reset");
      await p.click("#settings");
      await p.getByText("Sauvegardes et réinitialisation").click();
      await p.fill("#json", backup);
      await p.click("#import");
      assert.equal(await p.evaluate(() => stats(db.state).revenue), 200);
      assert.equal(
        await p.evaluate(() => stats(new Store(false).state).revenue),
        0
      );
      await p.click("#settings");
      await p.click("#simulate");
      await p.waitForSelector("#results");
      assert.deepEqual(
        await p.evaluate(() => [
          stats(db.state).wins,
          stats(new Store(false).state).revenue
        ]),
        [10, 0]
      );
      await p.evaluate(() => {
        let old = {
          version: 2,
          first: 1,
          last: 50,
          exclude: "",
          gifts: Array(10).fill({}),
          school: "École test",
          log: [{ ticket: 4 }],
          timeA: 0.2
        };
        localStorage.setItem("rostand.v2.reel", JSON.stringify(old));
        localStorage.removeItem("rostand.v3.reel");
        location.hash = "reel";
      });
      await p.reload();
      await p.waitForSelector("#migrate");
      assert.match(await p.inputValue("#legacy"), /rostand-1.1/);
      await p.click("#migrate");
      await p.waitForFunction(
        () => document.querySelector("#school").textContent === "École test"
      );
      assert.deepEqual(
        await p.evaluate(() => [
          stats(db.state).revenue,
          JSON.parse(localStorage.getItem("rostand.v2.reel")).log.length
        ]),
        [0, 1]
      );
      // Ordre contrôlé dans ce profil jetable pour exercer les deux arrêts.
      await p.evaluate(() => {
        db.change((s) => {
          s.total = 3;
          s.prizes = 1;
          s.deck = [false, true, false];
          s.requirePayment = false;
        });
        render();
      });
      await p.click("#start");
      await p.waitForSelector("#next");
      assert.match(await p.textContent("#panel"), /Pas de chance/);
      await p.click("#next");
      await p.click("#start");
      await p.waitForSelector("#next");
      assert.match(await p.textContent("#panel"), /Bravo/);
      await p.click("#next");
      await p.waitForSelector("#stop");
      assert.match(await p.textContent("#panel"), /Ne plus encaisser/);
      assert(await p.isDisabled("#pay"));
      assert(await p.isDisabled("#start"));
      await p.click("#stop");
      assert(await p.evaluate(() => db.state.closed));
      await p.click("#results");
      assert.equal((await p.inputValue("#copy")).trim().split("\n").length, 3);
      await p.evaluate(() => {
        var s = initial(false);
        s.total = s.prizes = 1;
        s.timeA = 0.1;
        db.replace(s);
        closePanel();
        render();
      });
      await p.click("#pay");
      await p.click("#start");
      await p.click("#next");
      await p.waitForSelector("#results");
      assert.match(await p.textContent("#panel"), /Session clôturée/);
      assert.deepEqual(errors, []);
      console.log(
        "✓",
        engine.name(),
        "paiement, reprise hors ligne, sauvegardes, migration, épuisement et clôture"
      );
    } finally {
      await browser.close();
    }
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
