export const flows = [
  async (page, click, see) => {
    await see("Coverage gaps");
    await click("Fill gaps");
    await see("All shifts covered");
    await page.getByLabel("An Tran Mon").selectOption("Off");
    await page.waitForFunction(
      () => document.querySelector("main select").value === "Off",
    );
    await see("Early coverage");
  },
];
