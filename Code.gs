function doGet() {
  return HtmlService.createHtmlOutputFromFile('Dashboard')
    .setTitle('Lacrosse Shot Analysis')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// This is the main entry function
function showDashboard() {
  const html = HtmlService.createHtmlOutputFromFile('Dashboard')
    .setWidth(1000)
    .setHeight(800)
    .setTitle('Lacrosse Shot Analysis Dashboard');
  SpreadsheetApp.getUi().showModalDialog(html, 'Lacrosse Shot Analysis Dashboard');
}

// Add this function to get your shot data from the sheet
function getShotData() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('2025NLHSBoys'); // Change 'Data' to your actual sheet name
    
    if (!sheet) {
      throw new Error("Could not find sheet named 'Data'. Please make sure the sheet exists.");
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    if (values.length <= 1) {
      throw new Error("No data found in the sheet. Please make sure your sheet contains data.");
    }
    
    // Get headers from first row
    const headers = values[0];
    
    // Validate minimum required columns
    const requiredColumns = ['Game', 'Quarter', 'Player #', 'x', 'y', 'E'];
    for (const col of requiredColumns) {
      if (!headers.includes(col)) {
        throw new Error(`Required column '${col}' not found in data sheet. Please check your data format.`);
      }
    }
    
    // Convert data to array of objects
    const data = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const shotObject = {};
      
      for (let j = 0; j < headers.length; j++) {
        // Map headers to object properties
        const header = headers[j];
        
        // Map Google Sheet headers to expected property names
        let propertyName = header;
        if (header === 'Game') propertyName = 'game';
        if (header === 'Quarter') propertyName = 'quarter';
        if (header === 'Player #') propertyName = 'player';
        if (header === 'x') propertyName = 'x';
        if (header === 'y') propertyName = 'y';
        if (header === 'E') propertyName = 'outcome';
        if (header === 'Hand/angles') propertyName = 'hand_angle';
        if (header === 'est time in game') propertyName = 'time';
        if (header === 'Situation') propertyName = 'situation';
        
        // Ensure x and y are parsed as numbers
      if (propertyName === 'x' || propertyName === 'y') {
        shotObject[propertyName] = parseFloat(row[j]) || 0;
      } else if (propertyName === 'player') {
        // Ensure player is stored properly (could be number or string)
        const playerValue = row[j];
        if (typeof playerValue === 'number') {
          shotObject[propertyName] = playerValue;
        } else {
          // Try to parse as number first, then fall back to string
          const parsedPlayer = parseFloat(playerValue);
          shotObject[propertyName] = isNaN(parsedPlayer) ? playerValue : parsedPlayer;
        }
      } else {
        shotObject[propertyName] = row[j];
      }
      }
      
      data.push(shotObject);
    }
    
    return data;
  } catch (error) {
    Logger.log('Error in getShotData: ' + error.message);
    return {error: error.message};
  }
}

// This creates a menu in the spreadsheet
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('Lacrosse Analytics')
      .addItem('Show Shot Dashboard', 'showDashboard')
      .addToUi();
  } catch (error) {
    Logger.log('Error in onOpen: ' + error.message);
  }
}
