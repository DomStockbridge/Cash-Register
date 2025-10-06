const sentence = document.getElementById("change-due");
const cashInput = document.getElementById("cash");
const btn = document.getElementById("purchase-btn");
const till = document.getElementById("till");

let price = 1.87;
let cid = [
  ['1p', 1.01],
  ['5p', 2.05],
  ['10p', 3.1],
  ['20p', 4.25],
  ['50p', 2.5],
  ['£1', 90],
  ['£5', 55],
  ['£10', 20],
  ['£20', 60],
  ['£50', 100]
];

const currencyUnits = [
  ["£50", 50],
  ["£20", 20],
  ["£10", 10],
  ["£5", 5],
  ["£1", 1],
  ['50p', 2.5],
  ["20p", 0.20],
  ["10p", 0.1],
  ["5p", 0.05],
  ["1p", 0.01]
];

// Display initial till
const displayTill = () => {
  till.innerHTML = cid.map(([name, amount]) => `${name}: £${amount.toFixed(2)}`).join("<br>");
};
displayTill();

// Round helper
const round = num => Math.round(num * 100) / 100;

// Calculate change
const calculateChange = (price, cash, cid) => {
  let changeDue = round(cash - price);
  let changeArr = [];
  let drawerCopy = JSON.parse(JSON.stringify(cid));
  let totalInDrawer = round(drawerCopy.reduce((sum, item) => sum + item[1], 0));

  // CLOSED
  if (totalInDrawer === changeDue) {
  // Sort descending by currencyUnits order
  const sortedDrawer = currencyUnits.map(([name]) => {
    const item = drawerCopy.find(d => d[0] === name);
    return [item[0], item[1]];
  }).filter(item => item[1] > 0); // only include denominations with > $0

  return { status: "CLOSED", change: sortedDrawer };
}


  // INSUFFICIENT_FUNDS if drawer total < change
  if (totalInDrawer < changeDue) {
    return { status: "Insufficient Funds.", change: [] };
  }

  // Give change
  for (let [name, value] of currencyUnits) {
    let drawerItem = drawerCopy.find(item => item[0] === name);
    let amountAvailable = drawerItem[1];
    let amountToGive = 0;

    while (changeDue >= value && amountAvailable >= value) {
      amountToGive = round(amountToGive + value);
      amountAvailable = round(amountAvailable - value);
      changeDue = round(changeDue - value);
    }

    if (amountToGive > 0) {
      changeArr.push([name, amountToGive]);
      drawerItem[1] = amountAvailable;
    }
  }

  // Could not provide exact change
  if (changeDue > 0) {
    return { status: "Insufficient Funds.", change: [] };
  }

  return { status: "OPEN", change: changeArr, updatedCid: drawerCopy };
};

// Button click event
btn.addEventListener("click", (e) => {
  e.preventDefault()
  let customerCash = parseFloat(cashInput.value);

  if (isNaN(customerCash)) {
    alert("Enter a valid number");
    return;
  }

  if (customerCash < price) {
    sentence.textContent = "Status: Insufficient Funds.";
    alert("Customer does not have enough money to purchase the item");
  } else if (customerCash === price) {
    sentence.textContent = "No change due - customer paid with exact cash";
  } else {
    const result = calculateChange(price, customerCash, cid);

    if (result.status === "Insufficient Funds.") {
      sentence.textContent = "Status: Insufficient Funds.";
    } else if (result.status === "CLOSED") {
      cid = result.change;
      sentence.textContent = "Status: CLOSED " + result.change.map(([name, amt]) => `${name}: £${amt.toFixed(2)}`).join(" ");
      displayTill();
    } else if (result.status === "OPEN") {
      cid = result.updatedCid;
      sentence.textContent = "Status: OPEN " + result.change.map(([name, amt]) => `${name}: £${amt.toFixed(2)}`).join(" ");
      displayTill();
    }
  }

  cashInput.value = "";
});
