# CSV Import/Export Functionality for Players

## Overview
The Players tab now includes comprehensive CSV import and export functionality that allows you to:
- Export all players data to a CSV file with timestamp
- Import players from a CSV file with validation and preview

## Features

### CSV Export
- **Location**: Players tab → Export CSV button
- **Access**: Available to all users (no authentication required)
- **Output**: Downloads a CSV file with timestamp in filename (e.g., `players_export_2024-01-15T10-30-45.csv`)
- **Data Included**: Player Name, Team Name, Year, Department, Section, Phone, Roll Number, Team ID

### CSV Import
- **Location**: Players tab → Import CSV button (visible only to authenticated admin/mentor users)
- **Access**: Requires admin or mentor authentication
- **Process**: 
  1. Click Import CSV button
  2. Select CSV file
  3. Preview import data
  4. Confirm import
- **Validation**: Checks for duplicate players and validates team names

## CSV Format

### Required Columns
The CSV file must include these headers (case-insensitive):
- `Player Name` (required)
- `Team Name` (required)
- `Year` (optional)
- `Department` (optional)
- `Section` (optional)
- `Phone` (optional)
- `Roll Number` (optional)
- `Team ID` (optional)

### Sample CSV Format
```csv
Player Name,Team Name,Year,Department,Section,Phone,Roll Number,Team ID
John Doe,Lions,2,Computer Science,A,9876543210,CS2023001,
Jane Smith,Tigers,3,Electronics,B,9876543211,EC2022001,
Mike Johnson,Eagles,1,Mechanical,C,9876543212,ME2024001,
```

## Import Process

### Step 1: File Selection
- Click the "Import CSV" button
- Select a CSV file from your computer
- Only `.csv` files are accepted

### Step 2: Data Validation
The system will:
- Parse the CSV file
- Validate required fields (Player Name, Team Name)
- Check for duplicate players (by name and roll number)
- Verify team names exist in the system

### Step 3: Preview
- Review the parsed data in a preview table
- See how many players will be imported
- Check for any validation warnings

### Step 4: Confirmation
- Click "Import X Players" to proceed
- Or "Cancel" to abort the import

### Step 5: Results
- Successfully imported players are added to their respective teams
- Failed imports are logged with error messages
- Toast notifications show the results

## Error Handling

### Common Import Errors
1. **Team Not Found**: Team name in CSV doesn't match existing teams
2. **Duplicate Player**: Player with same name and roll number already exists
3. **Invalid Format**: CSV file format is incorrect
4. **Missing Required Fields**: Player Name or Team Name is missing

### Error Messages
- All errors are logged to the browser console
- Toast notifications show summary of successes/failures
- Detailed error messages help identify specific issues

## Technical Details

### Export Implementation
- Uses browser's Blob API to create downloadable CSV
- Includes proper CSV escaping for special characters
- Timestamp format: `YYYY-MM-DDTHH-MM-SS`

### Import Implementation
- Uses FileReader API to read CSV files
- Custom CSV parser handles quoted fields and commas
- Validates data before making API calls
- Updates local data and refreshes UI after successful import

### Security Considerations
- Import functionality requires authentication
- Only admin and mentor roles can import data
- Data validation prevents malicious input
- Team names must match exactly (case-sensitive)

## Usage Tips

### For Export
1. Use the export feature to backup player data
2. Export before making bulk changes
3. Share exported data with other administrators

### For Import
1. Ensure team names in CSV match existing teams exactly
2. Use roll numbers to avoid duplicate players
3. Test with a small CSV file first
4. Check the preview before confirming import

### CSV File Preparation
1. Use a spreadsheet application (Excel, Google Sheets) to create CSV
2. Save as CSV format (not Excel format)
3. Ensure team names match exactly with existing teams
4. Include roll numbers to prevent duplicates
5. Use proper formatting for phone numbers and other fields

## Troubleshooting

### Import Issues
- **"No valid player data found"**: Check CSV format and required columns
- **"Team not found"**: Verify team names match existing teams exactly
- **"Player already exists"**: Check for duplicate names and roll numbers

### Export Issues
- **"No players data to export"**: Ensure there are players in the system
- **Download not working**: Check browser settings for file downloads

### General Issues
- Clear browser cache if buttons don't appear
- Check authentication status for import functionality
- Verify file permissions for CSV files
