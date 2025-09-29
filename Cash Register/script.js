const sentence = document.getElementById("change-due");
const cashInput = document.getElementById("cash");
const btn = document.getElementById("purchase-btn");
const till = document.getElementById("till");

let price = 1.87;
let cid = [
  ['PENNY', 1.01],
  ['NICKEL', 2.05],
  ['DIME', 3.1],
  ['QUARTER', 4.25],
  ['ONE', 90],
  ['FIVE', 55],
  ['TEN', 20],
  ['TWENTY', 60],
  ['ONE HUNDRED', 100]
];

const currencyUnits = [
  ["ONE HUNDRED", 100],
  ["TWENTY", 20],
  ["TEN", 10],
  ["FIVE", 5],
  ["ONE", 1],
  ["QUARTER", 0.25],
  ["DIME", 0.1],
  ["NICKEL", 0.05],
  ["PENNY", 0.01]
];

// Display initial till
const displayTill = () => {
  till.innerHTML = cid.map(item => item.join(": $")).join("<br>");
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
    return { status: "INSUFFICIENT_FUNDS", change: [] };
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
    return { status: "INSUFFICIENT_FUNDS", change: [] };
  }

  return { status: "OPEN", change: changeArr, updatedCid: drawerCopy };
};

// Button click event
btn.addEventListener("click", () => {
  let customerCash = parseFloat(cashInput.value);

  if (isNaN(customerCash)) {
    alert("Enter a valid number");
    return;
  }

  if (customerCash < price) {
    sentence.textContent = "Status: INSUFFICIENT_FUNDS";
    alert("Customer does not have enough money to purchase the item");
  } else if (customerCash === price) {
    sentence.textContent = "No change due - customer paid with exact cash";
  } else {
    const result = calculateChange(price, customerCash, cid);

    if (result.status === "INSUFFICIENT_FUNDS") {
      sentence.textContent = "Status: INSUFFICIENT_FUNDS";
    } else if (result.status === "CLOSED") {
      cid = result.change;
      sentence.textContent = "Status: CLOSED " + result.change.map(([name, amt]) => `${name}: $${amt.toFixed(2)}`).join(" ");
      displayTill();
    } else if (result.status === "OPEN") {
      cid = result.updatedCid;
      sentence.textContent = "Status: OPEN " + result.change.map(([name, amt]) => `${name}: $${amt.toFixed(2)}`).join(" ");
      displayTill();
    }
  }

  cashInput.value = "";
});