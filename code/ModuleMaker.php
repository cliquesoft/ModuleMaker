<?php
# ModuleMaker.php
#
# Created	2025/03/11 by Dave Henderson (support@cliquesoft.org)
# Updated	2025/09/29 by Dave Henderson (support@cliquesoft.org)
#
# Unless a valid Cliquesoft Private License (CPLv1) has been purchased for your
# device, this software is licensed under the Cliquesoft Public License (CPLv2)
# as found on the Cliquesoft website at www.cliquesoft.org.
#
# This program is distributed in the hope that it will be useful, but WITHOUT
# ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
# FOR A PARTICULAR PURPOSE. See the appropriate Cliquesoft License for details.


# Constant Definitions
define("MODULE",'Module Maker');				# the name of this module
define("SCRIPT",basename($_SERVER['SCRIPT_NAME']));		# the name of this script (for tracing bugs and automated messages)

# Module Requirements						  NOTE: MUST come below Module Constant Definitions
require_once('../../sqlaccess');
require_once('../data/_modules/ApplicationSettings/config.php');
require_once('_Project.php');
require_once('_Contact.php');
require_once('_Database.php');
require_once('_Security.php');

# Start or resume the PHP session				  NOTE: gains access to $_SESSION variables in this script
session_start();




# format the dates in UTC
$_ = gmdate("Y-m-d H:i:s",time());		# used this mannor so all the times will be the exact same (also see http://php.net/manual/en/function.gmdate.php)




# define general info for any error generated below
$__sInfo['name'] = 'Unknown';
$__sInfo['contact'] = 'Unknown';
$__sInfo['other'] = 'n/a';




# define the maintenance function
function ModuleMaker_Maintenance() {
	return true;
}




# define the commerce function
function ModuleMaker_Commerce() {
	# there is currently no processing for commerce
	return true;
}










# now exit this script if it is being called from the maintenance.php file (since we just needed access to the above functions)
if ((php_sapi_name() == 'cli' && count($argv) == 1)) { return true; }	# NOTE: this should execute when sourcing this file to call maintenance and commerce only!










# create the header for any processing below...
if (($_POST['A'] == 'Load' && $_POST['T'] == 'Module') ||  ($_POST['A'] == 'render' && $_POST['T'] == 'layout')) {	# if we're loading the HTML/css, then...
	header('Content-Type: text/html; charset=utf-8');
} else {						# otherwise, we're interacting with the database and need to use XML
	header('Content-Type: text/xml; charset=utf-8');
	echo "<?xml version='1.0' encoding='UTF-8'?>\n\n";
}










# -- Common Functions --														LEFT OFF - get these below 2 functions to work with consolidated code

function ProcessHTML($sModule,$sTab,$idTabs,$nTabIndex,$sType='tab') {
# Generates the HTML code of the passed tab id, for the header buttons or tab.
# sModule	The module name to process		NOTE: this value needs to be in CamelCase!
# sTab		The tab name to process			NOTE: this can be blank if sType=='buttons'
# idTabs	The DB row id of the tab to process
# nTabIndex	The index of the tab that this HTML belongs to (e.g. Help=0, List=1, General=2, ...)
# sType		Defines which type of HTML to generate: (header) buttons, tab
	global $__sInfo,$_LinkDB;

	# https://stackoverflow.com/questions/74193905/how-to-bring-different-values-from-results-column-into-single-row-by-value-from
	$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
# LEFT OFF - update the below sLanguage value to be dynamic based on the languages selected on the dashboard
	$__sInfo['command'] = "
		SELECT
			tblObjects.*,tblTabs.sName AS sTab,tblGroups.sName AS sGroup,CONCAT(IFNULL(GROUP_CONCAT(tblStyles.sName SEPARATOR ' '),''), IF(tblObjects.bEncrypted=1,' encrypted', '')) AS sClasses, tblLanguages.sPlaceholder, tblLanguages.sLabel, tblLanguages.sTooltip, tblLanguages.sDescription
		FROM
			".DB_PRFX."ModuleMaker_Layout tblLayout
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Groups tblGroups ON tblLayout.fkGroups=tblGroups.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Tabs tblTabs ON tblGroups.fkTabs=tblTabs.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Objects tblObjects ON tblGroups.id=tblObjects.fkGroups
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Styling tblStyling ON tblObjects.id=tblStyling.fkObjects
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Languages tblLanguages ON tblObjects.id=tblLanguages.fkObjects AND tblLanguages.sLanguage='en'
		WHERE
			tblLayout.fkTabs=? AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0 AND tblObjects.bDisabled=0 AND tblLanguages.bDisabled=0 AND tblObjects.nParent=0 AND (tblObjects.sVisibility='a' OR tblObjects.sVisibility='b') AND (IFNULL(tblStyling.bDisabled,0)=0)
		GROUP BY
			tblObjects.sName
		ORDER BY
			tblLayout.nIndex ASC,tblObjects.nLine ASC,tblObjects.nIndex ASC";
# VER2 - perhaps continue playing with this to get the parents and children to be listed behind one another
#		WHERE
#			tblLayout.fkTabs=3 AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0 AND tblObjects.bDisabled=0 AND tblLanguages.bDisabled=0 AND (tblObjects.sVisibility='a' OR tblObjects.sVisibility='b') AND (IFNULL(tblStyling.bDisabled,0)=0)
#		GROUP BY
#			tblObjects.sName
#		ORDER BY
#			tblLayout.nIndex ASC,tblObjects.nLine ASC,tblObjects.nParent ASC,tblObjects.nIndex ASC

# UPDATED 2025/09/27
#			tblObjects.*,tblTabs.sName AS sTab,tblGroups.sName AS sGroup,IFNULL(GROUP_CONCAT(tblStyles.sName SEPARATOR ' '),'') AS sClasses
	$__sInfo['values'] = '[i] '.$idTabs;
	$Objects = $_LinkDB->prepare($__sInfo['command']);
	$Objects->bind_param('i', $idTabs);
	$Objects->execute();
	$Objects = $Objects->get_result();
#file_put_contents('debug.txt', "03\n", FILE_APPEND);

	if ($sType == 'tab')									# if we're writing the HTML for the iterated tab, then...
		{ $HTML = "\t<div id='oTabs".$nTabIndex."_".$sModule."' class='Tab'>\n"; }
	else											# otherwise we're writing the header buttons, so create the default 'Help' now...
		{ $HTML = ''; }

	# initialize the following variables
	$sLabels = '';
	$sObjects = '';
	$sHidden = '';
	$nLine = -1;
# MOVED 2025/09/29 - moved into the ProcessObject() function
#	$bSeparate = false;
	$sGroup = '';
# MOVED 2025/09/29 - moved into the ProcessObject() function
#	$s_Load = [];										# creates an array to store the onLoad code for searchable textboxes
	$s_Listing = [];									# creates an array to store each groups Listing value
	$bTable = false;									# indicates if we're processing a table or not
	$sCode = '';

	# Determine any search result listing text
	while ($object = $Objects->fetch_assoc()) {
		if ($sGroup != $object['sGroup']) {						# if we've switched to a new group, then...
			$sGroup = $object['sGroup'];						#    store the iterated group so we know when we iterate to a new one
			$s_Listing[$object['sGroup']] = '';					#    create an initial blank value
		}

		if ($object['sListing'] == 'n') { continue; }					# skip all objects that are not part of the listing value

		$sValue = ($object['bEncrypted'] ? '!'.$object['sName'] : $object['sName']);

		if ($object['sListing'] == 'y') { $s_Listing[$object['sGroup']] .= ($s_Listing[$object['sGroup']] == '' ? $sValue : '|'.$sValue); }
		else if ($object['sListing'] == ',') { $s_Listing[$object['sGroup']] .= ($s_Listing[$object['sGroup']] == '' ? $sValue : '|,'.$sValue.','); }
		else if ($object['sListing'] == '[') { $s_Listing[$object['sGroup']] .= ($s_Listing[$object['sGroup']] == '' ? $sValue : '|['.$sValue.']'); }
	}

	# Write each object associated with the tab
	$sGroup = '';										# reset the variable value
	$Objects->data_seek(0);									# reset the record pointer back to the first record in the results list to re-process below
	while ($object = $Objects->fetch_assoc()) {
#file_put_contents('debug.txt', "Object |".$object['sName']."|\n", FILE_APPEND);
		# Perform some variable adjustments
		$object['sClasses'] = str_replace('.', '', $object['sClasses']);		# remove periods from ALL custom class names
		$sName = $object['sName']."_".$sModule;

		# 1. Obtain any javascript related to the object
		$__sInfo['error'] = "Failed to obtain javascript for the iterated object in the database.";
		$__sInfo['command'] = "
			SELECT
				tblActions.id,tblActions.sName,tblCode.sCode
			FROM
				".DB_PRFX."ModuleMaker_Actions tblActions
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblActions.fkCode_EventJS=tblCode.id
			WHERE
				tblActions.bDisabled=0 AND tblActions.fkObjects=".$object['id']." AND tblActions.fkCode_EventJS<>0";
		$__sInfo['values'] = 'None';
		$CodeJS = $_LinkDB->query($__sInfo['command']);

		# Add the code for the buttons
		# https://stackoverflow.com/questions/19282760/what-is-a-fallback-for-the-hamburger-icon-or-html-entity-9776
		if ($sType == 'buttons') {							# if we're writing the HTML for the tab header buttons, then...
			if (strpos($object['sClasses'], 'HeaderButton') === false) { continue; }

			if ($CodeJS->num_rows > 0) {							# if there is saved javascript for the object, then...
				while ($codejs = $CodeJS->fetch_assoc())
					{ $sCode .= ' '.$codejs['sName'].'="'.$codejs['sCode'].'"'; }

# REMOVED 2025/09/13 - removed so that the header buttons CAN have different styling
#				$object['sClasses'] = str_replace('HeaderButton', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				$HTML .= "		<li><input type='button' id='".$sName."' value='".$language['sLabel']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." />\n";
			}
			continue;								# the below code is for the module, so go ahead and iterate through the stored objects
		} else if ($sType == 'tab') {
			# Start/End a group of objects
//			if ($sGroup != $object['sGroup']) {
			if ($sGroup == '') {								# NOTE: this should ony run once in the beginning to create the HTML of the first group
#file_put_contents('debug.txt', "   Group change (top) |".$sGroup."|".$object['sGroup']."|\n", FILE_APPEND);
//				if ($sGroup != '') { $HTML .= "\n\t\t</ul>\n\t\t</form>\n"; }	# if we ARE adding a second+ group, then we need to terminate the previous one
				$HTML .= "\t\t<form id='".$object['sGroup']."_".$sModule."' class='Group' data-listing='".$s_Listing[$object['sGroup']]."'>\n";	# now start the first/new group
				$HTML .= "\t\t   <ul>";
				$sGroup = $object['sGroup'];										# store the iterated group so we know when we iterate to a new one
			}

			# Skip adding the object depending on its visibility
			if ($object['sVisibility'] == 'f') { continue; }					# if the object is only visible in the front-end (e.g. website), then skip processing it here
			if (strpos($object['sClasses'], 'HeaderButton') !== false) { continue; }		# we do NOT process tab header buttons in this call to ProcessHTML, but in a different call and where the <ul class='Buttons'> section is ProcessObject()...
		}


		# -- Lets process the object! --


		# 2. Obtain any children to the iterated object
		#    NOTE: we had to separate this because we can't get the database result set to list parents followed by their children; perhaps revision will enable that
		# https://stackoverflow.com/questions/27984786/how-can-i-use-ifnull-in-where-clause
		$__sInfo['error'] = "Failed to obtain child objects for the iterated parent in the database.";
# LEFT OFF - update the below sLanguage value to be dynamic based on the languages selected on the dashboard
		$__sInfo['command'] = "
			SELECT
				tblObjects.*,IFNULL(GROUP_CONCAT(tblStyles.sName SEPARATOR ' '),'') AS sClasses, tblLanguages.sPlaceholder, tblLanguages.sLabel, tblLanguages.sTooltip, tblLanguages.sDescription
			FROM
				".DB_PRFX."ModuleMaker_Objects tblObjects
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styling tblStyling ON tblObjects.id=tblStyling.fkObjects
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Languages tblLanguages ON tblObjects.id=tblLanguages.fkObjects AND tblLanguages.sLanguage='en'
			WHERE
				tblObjects.nParent=".$object['id']." AND tblObjects.bDisabled=0 AND tblLanguages.bDisabled=0 AND (IFNULL(tblStyling.bDisabled,0)=0)
			GROUP BY
				tblObjects.sName
			ORDER BY
				tblObjects.nIndex ASC";
		$__sInfo['values'] = 'None';
		$Children = $_LinkDB->query($__sInfo['command']);

# MERGED 2025/09/29 - this is merged into the $Object and $Children sql calls above
#		# 3. Obtain the desired language
#		$__sInfo['error'] = "Failed to obtain languages for the iterated (child) object in the database.";
#		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=".($Children->num_rows === false || $Children->num_rows === 0 ? $object['id'] : $child['id'])." AND sLanguage='en'";
#		$__sInfo['values'] = 'None';
#		$Languages = $_LinkDB->query($__sInfo['command']);
#		if ($Languages->num_rows > 0) {			# if there are saved languages, then store them
#			$language = $Languages->fetch_assoc();
#		} else {					# otherwise, we need to store blank values
#			$language['sPlaceholder'] = '';
#			$language['sLabel'] = '';
#			$language['sTooltip'] = '';
#			$language['sDescription'] = '';
#		}
#file_put_contents('debug.txt', "Object |".$object['sName']."|\n", FILE_APPEND);



		# Process any children to the parent object
		if ($Children->num_rows > 0) {
			$nChildIndex = 0;					# NOTE: the parent would have an index of 0, so this gets incremented immediately below to 1
			while ($child = $Children->fetch_assoc()) {
# LEFT OFF - call the ProcessObject here if there are children;	cleanup the children code block in ProcessObject; also figure out what we're going to do with $nChildIndex
			}
		}

# LEFT OFF - the below call will be for non-children objects
		$HTML .= ProcessObject($sModule,$sTab,$sGroup,$object,$language,$CodeJS,$s_Listing,$sLabels,$sObjects,$sHidden,$nLine,$bTable);






	}

	if ($sType == 'buttons') { return $HTML; }					# if we're writing the HTML for the tab header buttons, then return the HTML and exit this function

	# make some adjustments to the variable values before adding to the HTML
	if ($sLabels != '') { $sLabels = '<labels>'.$sLabels.'</labels>'; }		# if we have labels for the objects on a line, then we need to surround with HTML tags
	if ($sObjects == '' && $sLabels != '') { $sObjects = '&nbsp;'; }		# if the entry is in the <labels> and not in the body, then we need to add a space
# LEFT OFF - the below may need to be uncommented
#	if (strpos($object['sClasses'], 'hiddenLine') !== false) { $sHidden = " class='hiddenLine ".$sName."'"; }
	if ($nLine == -1) { $HTML .= "\n\t\t\t<li".$sHidden.">".$sLabels.$sObjects;}	# if the last object to be processed was the only one on the line, then...
	else if ($nLine > -1) { $HTML .= $sLabels.$sObjects;}			# otherwise it was the last one of several, so we need a different output...

	$HTML .= "\n\t\t   </ul>\n\t\t</form>";
	$HTML .= "\n\t</div>\n\n\n";
# REMOVED 2025/09/05 - this was not in the JS side
#	$nIndex++;

	return $HTML;
}




function ProcessObject($sModule,$sTab,$sGroup,$object,$language,$CodeJS,$s_Listing,&$sLabels,&$sObjects,&$sHidden,&$nLine,&$bTable) {
# This is a supplemental function to ProcessHTML that parses each passed object
# sModule	The module name to process		NOTE: this value needs to be in CamelCase!
# sTab		The tab name to process			NOTE: this can be blank if sType=='buttons'
# idTabs	The DB row id of the tab to process
# nTabIndex	The index of the tab that this HTML belongs to (e.g. Help=0, List=1, General=2, ...)
# sType		Defines which type of HTML to generate: (header) buttons, tab
	global $__sInfo,$_LinkDB;

	$HTML = '';
	$sName = $object['sName']."_".$sModule;
	$sCode = '';
	$s_Load = [];										# creates an array to store the onLoad code for searchable textboxes
	$bSeparate = false;


# -- EVERYTHING FROM HERE DOWN: x pass into function: $sModule, $sTab, $sGroup, $object (array), $language (array), $CodeJS, $s_Listing
#				x pass by reference: $sLabels, $sObjects, $sHidden, $nLine, $bTable
#				x define internally: $s_Load, $bSeparate
#				x define $sCode in function (it's initialized and used above here); define $sName; define $HTML and return it's value

		# Store any javascript event code for the object
		$bBlur = false;									# if the onBlur event was processed
		$bDate = false;									# if the calendar toggle code has been added for applicable textboxes
		$bClick = false;
		$bSearch = false;
		$sBlur = "document.getElementById('o".$object['sName']."Results_".$sModule."').style.display='none';";
		$sDate = "Project('Calendar',event);";
		$sClick = $sBlur;
# UPDATED 2025/09/27
## DEV NOTE: the field tag is split as follows: include_new_option{true|false}|pipe_separated_display_values
#		$sSearch = "if(!Search('able','".$sName."','o".$object['sName']."Results_".$sModule."','o".$object['sName']."HID_".$sModule."')){return true;} Search('Submit','".$sName."','o".$object['sName']."Results_".$sModule."','".$sModule."_".$sTab."','".$object['sName']."','".($object['sTag'] != '' && strpos($object['sTag'],'|') !== false ? substr($object['sTag'],strpos($object['sTag'],'|')+1) : '')."'".($object['sTag'] != '' ? ",'".substr($object['sTag'],0,strpos($object['sTag'],'|'))."'" : '').");";
# DEV NOTE: the field tag indicates the Search('Submit',...,bNew) value; this is only applicable for textboxes
		$sSearch = "if(!Search('able','".$sName."','o".$object['sName']."Results_".$sModule."','o".$object['sName']."HID_".$sModule."')){return true;} Search('Submit','".$sName."','o".$object['sName']."Results_".$sModule."','".$sModule."_".$sTab."','".$object['sName']."','".$object['sTag']."'".($s_Listing[$object['sGroup']] != '' ? ",'".$s_Listing[$object['sGroup']]."'" : '').");";
# REMOVED 2025/09/18
#		$bHideBlur = false;								# if the UI cleanup code has been added for applicable textboxes
#		$bHideClick = false;
		$s_Load[$object['sName']] = "function(){alert('Assign the loading function using the fields \"-Load from Search Results-\" action.');}";
		if ($CodeJS->num_rows > 0) {							# if there is saved javascript for the object, then...
			while ($codejs = $CodeJS->fetch_assoc()) {
# VER2 - is there a better way to identify javascript events; the below may cause issues!
				if (substr($codejs['sName'],0,2) != 'on') { continue; }		# skip any code that isn't a javascript event (e.g. onClick, onMouseOver, etc)

				# as long as we're NOT dealing with an onLoad event for a searchable field, then...
#				if ($codejs['sName'] != 'onLoad' && strpos($object['sClasses'], 'searchable') === false)
				if ($codejs['sName'] != 'onLoad')
					{ $sCode .= ' '.$codejs['sName'].'="'; }
#file_put_contents('debug.txt', "code |".$object['sName']."|".$codejs['sName']."|\n", FILE_APPEND);

				# if we are dealing with a textbox -AND- not a span (e.g. not 'textbox12'), then...
# UPDATED 2025/09/18 - there can only be one primary styling per object
#				if (strpos($object['sClasses'], 'textbox') !== false && strpos($object['sClasses'], 'infobox') === false) {
				if (strpos($object['sClasses'], 'textbox') !== false) {
					# if we've cycled to an 'onBlur' event, then...
					if ($codejs['sName'] == 'onBlur') {
						if (strpos($object['sClasses'], 'searchable') !== false) {	# if it is a searchable field...
# UPDATED 2025/09/18 - the user-defined code never got added
#							$sCode .= (($sCode == '') ? '' : ' ') . "document.getElementById('oMatches".$object['sName']."_".$sModule."').style.display='none';";
							$sCode .= $sBlur.' ';
# UPDATED 2025/09/18
#							$bHideBlur = true;
							$bBlur = true;
						}
					# if we've cycled to an 'onClick' event, then...
					} else if ($codejs['sName'] == 'onClick') {
						if ($object['sType'] == 'e') {			# if it is a date entry...
# UPDATED 2025/09/18 - some of this is now handled below
#							$sCode .= "Project('Calendar',event); ".$codejs['sCode'].'"';
							$sCode .= $sDate.' ';
							$bDate = true;
						} else if (strpos($object['sClasses'], 'searchable') !== false) {	# if it is a searchable field...
# UPDATED 2025/09/18 - the user-defined code never got added
#							$sCode .= (($sCode == '') ? '' : ' ') . "document.getElementById('oMatches".$object['sName']."_".$sModule."').style.display='none';";
							$sCode .= $sClick.' ';
# UPDATED 2025/09/18
#							$bHideClick = true;
							$bClick = true;
						}
					# if we've cycled to an 'onKeyUp' event -AND- it is a searchable field, then...
					} else if ($codejs['sName'] == 'onKeyUp' && strpos($object['sClasses'], 'searchable') !== false) {
						$sCode .= $sSearch.' ';
						$bSearch = true;
					# if we've cycled to an 'onLoad' event -AND- it is a searchable field, then...
					} else if ($codejs['sName'] == 'onLoad' && strpos($object['sClasses'], 'searchable') !== false) {
# DEV NOTE: the onLoad action for a searchable textbox is executed when an item in the matching combobox is selected
						# if the user specified the value as a function, then preserve what they entered
						if (substr($codejs['sCode'],0,10) == 'function(') { $s_Load[$object['sName']] = $codejs['sCode']; }
						# if the user specified the value as a string, then replace the quotes with special characters (since it's embedded in the HTML and already surrounded by quotes)
						else if (substr($codejs['sCode'],0,1) == '"') { $s_Load[$object['sName']] = '&quot;'.substr($codejs['sCode'],1,-1).'&quot;'; }
						# otherwise they did NOT specify either, so encapsulate with special characters
						else { $s_Load[$object['sName']] = '&quot;'.$codejs['sCode'].'&quot;'; }
						continue;					# we can continue to the next iteration since we've stored this code for use later down in the script
					}
# UPDATED - this step is now taken regardless
#				# otherwise, we need to add the saved Javascript code
#				} else { $sCode .= $codejs['sCode'].'"'; }
				}
				$sCode .= $codejs['sCode'].'"';
			}
		}
# UPDATED 2025/09/18 - there can only be one primary styling per object
#		if (strpos($object['sClasses'], 'textbox') !== false && strpos($object['sClasses'], 'infobox') === false) {
		if (strpos($object['sClasses'], 'textbox') !== false) {
			# if the 'onBlur' event was not added above, check if we need to add it now
# UPDATED 2025/09/18 - if it wasn't added above, then we need to write the entire HTML blurb now
#			if (! $bHideBlur && strpos($object['sClasses'], 'searchable') !== false)
#				{ $bHideBlur = true;	$sCode .= ($bBlur ? ' ' : ' onBlur="') . "document.getElementById('oMatches".$object['sName']."_".$sModule."').style.display='none';"; }
#			if ($bBlur || $bHideBlur) { $sCode .= '"'; }
			if (! $bBlur && strpos($object['sClasses'], 'searchable') !== false) { $sCode .= ' onBlur="'.$sBlur.'"'; }

			# if the 'onClick' event was not added above, check if we need to add it now
# UPDATED 2025/09/18 - if it wasn't added above, then we need to write the entire HTML blurb now
#			if (! $bDate && $object['sType'] == 'e')
#				{ $bDate = true; 	$sCode .= " onClick=\"Project('Calendar',event);"; }
			if (! $bDate && $object['sType'] == 'e') { $sCode .= ' onClick="'.$sDate.'"'; }
			# if the 'onClick' event was not added above, check if we need to add it now
# UPDATED 2025/09/18 - if it wasn't added above, then we need to write the entire HTML blurb now
#			if (! $bHideClick && strpos($object['sClasses'], 'textbox') !== false && strpos($object['sClasses'], 'searchable') !== false)
#				{ $bHideClick = true;	$sCode .= ($bDate ? ' ' : ' onClick="') . "document.getElementById('oMatches".$object['sName']."_".$sModule."').style.display='none';"; }
#			if ($bDate || $bHideClick) { $sCode .= '"'; }
			if (! $bClick && strpos($object['sClasses'], 'textbox') !== false && strpos($object['sClasses'], 'searchable') !== false) { $sCode .= ' onClick="'.$sClick.'"'; }

			# if the 'onKeyUp' event was not added above, check that we need to add it now
			if (! $bSearch && strpos($object['sClasses'], 'textbox') !== false && strpos($object['sClasses'], 'searchable') !== false) { $sCode .= ' onKeyUp="'.$sSearch.'"'; }
		}

		# add any 'tag' value (unless it's a searchable textbox)
		if ($object['sTag'] != '' && strpos($object['sClasses'], 'textbox') === false && strpos($object['sClasses'], 'searchable') === false) { $sCode .= ' '.$object['sTag']; }

		# if we need to add a new line, then do so!
		if ($nLine != $object['nLine']) {
#file_put_contents('debug.txt', "New Line |".($bSeparate ? 'true' : 'false')."|".$object['sClasses']."|".$sLabels."|".$sObjects."|\n", FILE_APPEND);
			# if we have labels for the objects on a line (that's not a button since that goes for its value), then we need to surround with HTML tags
			if ($sLabels != '') { $sLabels = '<labels>'.$sLabels.'</labels>'; }		# if we have labels for the objects on a line, then we need to surround with HTML tags
			if ($sObjects == '' && $sLabels != '') { $sObjects = '&nbsp;'; }		# if the entry is in the <labels> and not in the body, then we need to add a space

			if (strpos($object['sClasses'], 'hiddenLine') !== false) { $sHidden = " class='hiddenLine ".$sName."'"; }

			if (! $bSeparate) {							# if we're not separating the <labels> from the objects on different lines, then...
# UPDATED 2025/09/08
#				$HTML .= $sLabels.$sObjects."\n\t\t\t<li".$sHidden.">";
				if ($sGroup != $object['sGroup'] && $nLine == -1) {		#   if the iterated object is the first object in the new group, then...
#file_put_contents('debug.txt', "   NL top\n", FILE_APPEND);
					$HTML .= "\n\t\t\t<li".$sHidden.">".$sLabels.$sObjects;
				} else if ($sGroup != $object['sGroup'] && $nLine > -1) {	#   if we've stored several objects for the new group, then...
#file_put_contents('debug.txt', "   NL mid\n", FILE_APPEND);
					$HTML .= $sLabels.$sObjects;
				} else {							#   otherwise we're adding a new object for an existing group, so...
#file_put_contents('debug.txt', "   NL btm\n", FILE_APPEND);
					$HTML .= $sLabels.$sObjects."\n\t\t\t<li".$sHidden.">";
				}
			} else {
#file_put_contents('debug.txt', "   NL separate\n", FILE_APPEND);
 $HTML .= $sLabels."&nbsp;\n\t\t\t<li>".$sObjects."\n\t\t\t<li".$sHidden.">"; }			# otherwise we are, so make that change in the HTML

			$nLine = $object['nLine'];

			# reset variables
			$sObjects = '';
			$sLabels = '';
			$sHidden = '';
			$bSeparate = false;
		}

		# Start/End a group of objects
		if ($sGroup != $object['sGroup']) {
#file_put_contents('debug.txt', "   Group change (btm) |".$sGroup."|".$object['sGroup']."|\n", FILE_APPEND);
# UPDATED 2025/09/08
#			if ($sGroup != '') { $HTML .= "\n\t\t</ul>\n\t\t</form>\n"; }	# if we ARE adding a second+ group, then we need to terminate the previous one
			$HTML .= "\n\t\t   </ul>\n\t\t</form>\n";		# if we ARE adding a second+ group, then we need to terminate the previous one
			$HTML .= "\t\t<form id='".$sModule."_".$object['sTab'].($object['sTab'] != $object['sGroup'] ? '_'.$object['sGroup'] : '')."' class='Group' data-listing='".$s_Listing[$object['sGroup']]."'>\n";	# now start the first/new group
			$HTML .= "\t\t   <ul>";
			$sGroup = $object['sGroup'];										# store the iterated group so we know when we iterate to a new one
			$nLine = -1;					# reset the line so that the block of code above this one works correctly
		}

		# construct the <labels> for the line (excluding buttons since the sLabel is its text, images/videos since the sLabel is placed elsewhere)
		# NOTES: 
		#	- this MUST come below the appendage of a new <li> (in the code block above)
		#	- checkboxes and radio buttons use their 'placeholder' value as their <label> values
		#	- buttons and checkboxes can be included in the <labels> by giving it that css class
		if ($language['sLabel'] != '' && strpos($object['sClasses'], 'button') === false && strpos($object['sClasses'], 'image') === false && strpos($object['sClasses'], 'video') === false) {
			if (strpos($object['sClasses'], 'labels') === false)
				{ $sLabels .= ($sLabels == '') ? $language['sLabel'] : ', '.$language['sLabel']; }
			if (strpos($object['sClasses'], 'separate') !== false)
				{ $bSeparate = true; }
		}
#file_put_contents('debug.txt', "Processing object\n", FILE_APPEND);

		# Process the (parental) object
		if (strpos($object['sClasses'], 'checkbox') !== false) {
			# if we are processing a boolean checkbox group, then...
			if ($object['sType'] == 'b') {						# NOTE: boolean for this object just means it's true (checked) or false (unchecked)
				if (strpos($object['sClasses'], 'labels') === false) {
					$sObjects .= "<input type='checkbox' id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$sName."' class='checkboxLabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>";
				} else {
					$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
					$sLabels .= "<input type='checkbox' id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$sName."' class='checkboxLabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>";
				}
			# otherwise, we have a list so process the "parent"
			} else {
				if (strpos($object['sClasses'], 'labels') === false) {
					$sObjects .= "<input type='checkbox' id='".$sName."' value='".$object['sValue']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$sName."' class='checkboxLabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>";
				} else {
					$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
					$sLabels .= "<input type='checkbox' id='".$sName."' value='".$object['sValue']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$sName."' class='checkboxLabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>";
				}
			}
		} else if (strpos($object['sClasses'], 'radio') !== false) {
			// if we are processing a boolean radio button group, then...
			if ($object['sType'] == 'b') {
# DEV NOTE: the $language['sPlaceholder'] defines the value here separated via pipe (e.g. true|false, yes|no, ok|cancel, etc)
				$sObjects .= "<input type='radio' id='".$object['sName']."0_".$sModule."' name='".$sName."' value='true' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='true' class='radioLabel' title=\"".$language['sTooltip']."\">".substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|'))."</label>" .
					  "<input type='radio' id='".$object['sName']."1_".$sModule."' name='".$sName."' value='false' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='false' class='radioLabel' title=\"".$language['sTooltip']."\">".substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1)."</label>";
			// otherwise, we have a list so process the "parent"
			} else { $sObjects .= "<input type='radio' id='".$object['sName']."0_".$sModule."' name='".$sName."' value='".$object['sValue']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$object['sValue']."' class='radiolabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>"; }
		} else if (strpos($object['sClasses'], 'image') !== false) {
			if (strpos($object['sClasses'], 'labels') === false) {
				$sObjects .= "<img id='".$sName."' src='".$object['sValue']."' class='".$object['sClasses']."' alt=\"".$language['sPlaceholder']."\" title=\"".$language['sTooltip']."\"".$sCode." />";
			} else {
				$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				$sLabels .= "<img id='".$sName."' src='".$object['sValue']."' class='".$object['sClasses']."' alt=\"".$language['sPlaceholder']."\" title=\"".$language['sTooltip']."\"".$sCode." />";
			}
			if ($language['sLabel'] != '')
				{ $sLabels .= "<label class='imageLabel' title=\"".$language['sTooltip']."\"".$sCode.">".$language['sLabel']."</label>"; }
		} else if (strpos($object['sClasses'], 'video') !== false) {
# VER2 - implement video
			if ($language['sLabel'] != '')
				{ $sLabels .= "<label class='videoLabel' title=\"".$language['sTooltip']."\"".$sCode.">".$language['sLabel']."</label>"; }
		} else if (strpos($object['sClasses'], 'button') !== false) {
# DEV NOTE: buttons can be included in the <labels> by giving it that css class
			if (strpos($object['sClasses'], 'labels') === false) {
				$sObjects .= "<input type='button' id='".$sName."' value='".$language['sLabel']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." />";
			} else {
				$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				$sLabels .= "<input type='button' id='".$sName."' value='".$language['sLabel']."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." />";
			}
		} else if (strpos($object['sClasses'], 'combobox') !== false) {
			$sObjects .= "<select id='".$sName."' size='2' class='".$object['sClasses']."' data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." />\n";
			# if we are processing a boolean object, then...
			if ($object['sType'] == 'b') {
# DEV NOTE: the $language['sPlaceholder'] defines the <option> text here separated via pipe (e.g. true|false, yes|no, ok|cancel, etc); $object['sValue'] determines pre-selected option - either by <option value> or <option>text</option>
				$sObjects .= "\t\t\t\t<option value='true'".($object['sValue'] == 'true' || $object['sValue'] == substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) : 'True')."</option>\n" .
					  "\t\t\t\t<option value='false'".($object['sValue'] == 'false' || $object['sValue'] == substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) : 'False')."</option>\n";
			}
		} else if (strpos($object['sClasses'], 'listbox') !== false) {
			if (strpos($object['sClasses'], 'labels') === false) {
				$sObjects .= "<select id='".$sName."' size='1' class='".$object['sClasses']."' data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." />\n";
				# if we are processing a boolean object, then...
				if ($object['sType'] == 'b') {
# DEV NOTE: the $language['sPlaceholder'] defines the <option> text here separated via pipe (e.g. true|false, yes|no, ok|cancel, etc); $object['sValue'] determines pre-selected option - either by <option value> or <option>text</option>
					$sObjects .= "\t\t\t\t<option value='true'".($object['sValue'] == 'true' || $object['sValue'] == substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) : 'True')."</option>\n" .
						  "\t\t\t\t<option value='false'".($object['sValue'] == 'false' || $object['sValue'] == substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) : 'False')."</option>\n";
				}
			} else {
				$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				$sLabels .= "<select id='".$sName."' size='1' class='".$object['sClasses']."' data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." />\n";
				if ($object['sType'] == 'b') {
					$sLabels .= "\t\t\t\t<option value='true'".($object['sValue'] == 'true' || $object['sValue'] == substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|')) : 'True')."</option>\n" .
						  "\t\t\t\t<option value='false'".($object['sValue'] == 'false' || $object['sValue'] == substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) ? ' selected' : '').">".($language['sPlaceholder'] != '' ? substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1) : 'False')."</option>\n";
				}
			}
		} else if (strpos($object['sClasses'], 'passwordtoggle') !== false) {
			$sObjects .= "<img src='".$object['sValue']."' class='".$object['sClasses']."' title='".$language['sTooltip']."' onClick=\"Security('TogglePassword','Password');\" />";
		} else if (strpos($object['sClasses'], 'password') !== false) {
			$sObjects .= "<input type='password' id='".$sName."' class='".$object['sClasses']."' maxlength='".$object['nMaxLength']."' placeholder=\"".$language['sPlaceholder']."\" ".($object['bMandatory'] ? "data-mandatory='true' " : '')."data-validate=\"".($object['sValidate'] != '' ? str_replace('"', '\"', $object['sValidate']) : '')."\" data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." /><input type='password' id='confirm_".$sModule."' class='".$object['sClasses']." space' maxlength='".$object['nMaxLength']."' placeholder=\"Confirm\" data-validate=\"".($object['sValidate'] != '' ? str_replace('"', '\"', $object['sValidate']) : '')."\" data-description=\"Confirm Password\" title=\"Re-type the same password to confirm it was entered correctly\" />";
		} else if (strpos($object['sClasses'], 'infobox') !== false) {		# WARNING: this MUST come BEFORE the textbox indexOf (since span's can have related textbox css assignments [e.g. textbox12])
			if (strpos($object['sClasses'], 'labels') === false) {
				$sObjects .= "<span id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode.">&nbsp;</span>";
			} else {
				$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				$sLabels .= "<span id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode.">&nbsp;</span>";
			}
		} else if (strpos($object['sClasses'], 'textbox') !== false) {
			if (strpos($object['sClasses'], 'labels') === false) {
				if (strpos($object['sClasses'], 'searchable') !== false)
					{ $sObjects .= "<select id='o".$object['sName']."Results_".$sModule."' size='10' class='matches' onChange=\"Search('Select','o".$object['sName']."Results_".$sModule."','o".$object['sName']."HID_".$sModule."','".$sName."',".$s_Load[$object['sName']].");\"></select><input type='hidden' id='o".$object['sName']."HID_".$sModule."' value='0' />"; }
# DEV NOTE: each REQUIRED element needs a 'data-mandatory=true' (and data-description=[e.g.]'Physical address line 1') attribute to indicate if a value MUST be present before saving a record; this is for blank textboxes|textareas|passwords, 'Select...' listboxes|comboboxes
				$sObjects .= "<input type='textbox' id='".$sName."' class='".$object['sClasses']."' value=\"".$object['sValue']."\" maxlength='".$object['nMaxLength']."' placeholder=\"".$language['sPlaceholder']."\" ".($object['bMandatory'] ? "data-mandatory='true' " : '')."data-validate=\"".($object['sValidate'] != '' ? str_replace('"', '\"', $object['sValidate']) : '')."\" data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." />";
			} else {
				$object['sClasses'] = str_replace('labels', '', $object['sClasses']);		# remove the class so as to not impose that classes' css on the object
				if (strpos($object['sClasses'], 'searchable') !== false)
					{ $sLabels .= "<select id='o".$object['sName']."Results_".$sModule."' size='10' class='matches' onChange=\"Search('Select','o".$object['sName']."Results_".$sModule."','o".$object['sName']."HID_".$sModule."','".$sName."',".$s_Load[$object['sName']].");\"></select><input type='hidden' id='o".$object['sName']."HID_".$sModule."' value='0' />"; }
				$sLabels .= "<input type='textbox' id='".$sName."' class='".$object['sClasses']."' value=\"".$object['sValue']."\" maxlength='".$object['nMaxLength']."' placeholder=\"".$language['sPlaceholder']."\" ".($object['bMandatory'] ? "data-mandatory='true' " : '')."data-validate=\"".($object['sValidate'] != '' ? str_replace('"', '\"', $object['sValidate']) : '')."\" data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode." />";
			}
		} else if (strpos($object['sClasses'], 'textarea') !== false) {
			$sObjects .= "<textarea id='".$sName."' class='".$object['sClasses']."' maxlength='".$object['nMaxLength']."' placeholder=\"".$language['sPlaceholder']."\" ".($object['bMandatory'] ? "data-mandatory='true' " : '')."data-validate=\"".($object['sValidate'] != '' ? str_replace('"', '\"', $object['sValidate']) : '')."\" data-description=\"".($language['sDescription'] != '' ? str_replace('"', '\"', $language['sDescription']) : '')."\" title=\"".$language['sTooltip']."\"".$sCode.">".$object['sValue']."</textarea>";
		} else if (strpos($object['sClasses'], 'table') !== false) {
# DEV NOTE: tables should be basically constructed with all the first object in the tab>group being the table and all subsequent objects being children of that field
#	the Interface>Placement tab will mean each line in that combobox is a <tr> and each field on the same line is a <td> in that <tr>
# UPDATED 2025/09/27
#			$sObjects .= "<table id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode."></table>";
			$sObjects .= "<table id='".$sName."' class='".$object['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode.">";
			$bTable = true;
# REMOVED 2025/09/29 - this code isn't in a loop any longer since it's now in its own function
#			continue;						# skip processing any children for now...
# LEFT OFF - we processing the table, all the code above need to work to put its children in a <tr>/<td> and then the below code for any <select>/<radio> children they may have
#	the problem I face is that I can't get the SQL results to sort the records so that children are directly under their parents so we can just loop through ALL objects when $bTable==true
		}

// VER2 - can the below code be merged above since there's a lot of duplication of code between the two
		# Process any children to the parent object
		if ($Children->num_rows > 0) {
			$nChildIndex = 0;					# NOTE: the parent would have an index of 0, so this gets incremented immediately below to 1
			while ($child = $Children->fetch_assoc()) {
#file_put_contents('debug.txt', "Processing child |".$child['sName']."|\n", FILE_APPEND);
# VER2 - merge the below SQL calls into the Objects code above
# LEFT OFF - update the below sLanguage value to be dynamic based on the languages selected on the dashboard
				# 8. Obtain child languages
				$__sInfo['error'] = "Failed to obtain languages for the iterated child object in the database.";
				$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=".$child['id']." AND sLanguage='en'";
				$__sInfo['values'] = 'None';
				$ChildLangs = $_LinkDB->query($__sInfo['command']);
				if ($ChildLangs->num_rows > 0) {			# if there are saved languages, then...
					$language = $ChildLangs->fetch_assoc();
				} else {						# otherwise retain the values from the parent object set above
					$language['sPlaceholder'] = '';
					$language['sLabel'] = '';
					$language['sTooltip'] = '';
					$language['sDescription'] = '';
				}

				# 9. Obtain child javascript
				$__sInfo['error'] = "Failed to obtain javascript for the iterated child object in the database.";
				$__sInfo['command'] = "
					SELECT
						tblActions.id,tblActions.sName,tblCode.sCode
					FROM
						".DB_PRFX."ModuleMaker_Actions tblActions
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Code tblCode ON tblActions.fkCode_EventJS=tblCode.id
					WHERE
						tblActions.bDisabled=0 AND tblActions.fkObjects=".$child['id']." AND tblActions.fkCode_EventJS<>0";
				$__sInfo['values'] = 'None';
				$CodeJS = $_LinkDB->query($__sInfo['command']);


				# -- Lets do some work! --


				# Store any javascript event code for the object
				# NOTE: we only need minimal script storage here since there are limited objects that can be children to a parent object
				$sCode = '';
				if ($CodeJS->num_rows > 0) {			# if there is saved javascript for the object, then...
					while ($codejs = $CodeJS->fetch_assoc()) {
# VER2 - is there a better way to identify javascript events; the below may cause issues!
						if (substr($codejs['sName'],0,2) != 'on') { continue; }
						$sCode .= ' '.$codejs['sName'].'="'.$codejs['sCode'].'"';
					}
				}

				# Add any 'tag' value
				if ($child['sTag'] != '') { $sCode .= ' '.$child['sTag']; }

				# Perform some code adjustments
				$nChildIndex++;
				$child['sClasses'] = str_replace('.', '', $child['sClasses']);		# remove periods from ALL custom class names
				# $language['sPlaceholder'] = '';					# these are established above
				# $language['sTooltip'] = '';
				# $language['sLabel'] = '';
				# $language['sDescription'] = '';

				# Process the (child) object
				# NOTE: checkboxes don't need to have children like radio buttons
				if (strpos($object['sClasses'], 'radio') !== false) {
					# if we are processing a boolean radio button group, then...
					if ($child['sType'] == 'b') {
# DEV NOTE: the $language['sPlaceholder'] defines the value here separated via pipe (e.g. true|false, yes|no, ok|cancel, etc)
						$sObjects .= "<input type='radio' id='".$object['sName']."0_".$sModule."' name='".$sName."' value='true' class='".$child['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='true' class='radioLabel' title=\"".$language['sTooltip']."\">".substr($language['sPlaceholder'],0,strpos($language['sPlaceholder'],'|'))."</label>" .
							  "<input type='radio' id='".$object['sName']."1_".$sModule."' name='".$sName."' value='false' class='".$child['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='false' class='radioLabel' title=\"".$language['sTooltip']."\">".substr($language['sPlaceholder'],strpos($language['sPlaceholder'],'|')+1)."</label>";
					# otherwise, we have a list so process the "child"
					} else { $sObjects .= "<input type='radio' id='".$object['sName'].$nChildIndex."_".$sModule."' name='".$sName."' value='".$child['sValue']."' class='".$child['sClasses']."' title=\"".$language['sTooltip']."\"".$sCode." /><label for='".$child['sValue']."' class='radioLabel' title=\"".$language['sTooltip']."\">".$language['sPlaceholder']."</label>"; }
				} else if (strpos($object['sClasses'], 'combobox') !== false || strpos($object['sClasses'], 'listbox') !== false)
					{ $sObjects .= "\t\t\t\t<option value='".$child['sValue']."' ".$child['sTag']." title=\"".$language['sTooltip']."\">".$language['sLabel']."</option>\n"; }
			}
		}
#file_put_contents('debug.txt', "done with object/child\n", FILE_APPEND);

		# add a trailing tag is the object is a combo or listbox
		if (strpos($object['sClasses'], 'combobox') !== false || strpos($object['sClasses'], 'listbox') !== false) { $sObjects .= "\t\t\t    </select>"; }





# -- END OF FUNCTION

}




function ProcessCSS($sModule,$idThemes,$nIndent=0,$sType='project') {
# Generates the CSS code of the passed theme id, for the project or module.
# sModule	The module name to process		NOTE: this value needs to be in CamelCase!
# idThemes	The DB row id of the theme to process
# nIndent	The number of tabs to indent the code
# sType		Defines which type of CSS to generate: project, module
	global $__sInfo,$_LinkDB;

	if ($sType == 'project') {
		$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
		$__sInfo['command'] = "
			SELECT
				tblTheming.id,tblStyles.sName,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblTheming.fkStyles=tblStyles.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tblTheming.fkStyles<>0 AND tblTheming.fkObjects=0 AND tblStyles.bDisabled=0";
	} else {
# LEFT OFF - we need to grab only the styles for the groups associated with the module here
		# https://stackoverflow.com/questions/8532283/mysql-numbers-in-varchar-columns-query-issue
		$__sInfo['error'] = "Failed to obtain the object specific css for the requested module in the database.";
		$__sInfo['command'] = "
			SELECT
				tblTheming.id,tblObjects.sName,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblTheming.fkObjects=tblObjects.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tblTheming.fkStyles=0 AND tblTheming.fkObjects<>0 AND tblObjects.bDisabled=0";
	}
	$__sInfo['values'] = '[i] '.$_POST['idThemes'];
	$Styles = $_LinkDB->prepare($__sInfo['command']);
	$Styles->bind_param('i', $_POST['idThemes']);
	$Styles->execute();
	$Styles = $Styles->get_result();

	$CSS = '';
	$sPrefix = '';
	$sTabs = '';
	for ($i=0; $i<$nIndent; $i++) { $sTabs .= "\t"; }

	if ($Styles->num_rows > 0) {			# if there are saved styles, then...
		while ($style = $Styles->fetch_assoc()) {
			if ($sType == 'project') {
				# remove the preceeding dot if we're dealing with any object styles (or if it's a custom style that would already have the dot)
				switch($style['sName']) {
					case '*':
					case 'html':
					case 'body':
					case 'a':
					case 'h1':
					case 'h2':
					case 'h3':
					case 'ul':
					case 'li':
					case 'optgroup':
					case 'option':
					case 'labels':
						$sPrefix = '';
						break;
					default:
						$sPrefix = '.';
				}
				# also check these two values and adjust sPrefix accordingly
				if (substr($style['sName'],0,1) == '.' || substr($style['sName'],0,1) == '#') { $sPrefix = ''; }
			} else {
				$style['sName'] = '#'.$style['sName'].'_'.$sModule;
			}

			$CSS .= $sTabs . $sPrefix . $style['sName'] . " {" .
				str_replace("\n", "\n\t".$sTabs, "\n".$style['sCSS']) . "\n" .
				$sTabs . "}\n\n";
		}
	}

	return $CSS;
}




function ProcessJS($sModule,$idModules,$sType='module') {
# Generates the Javascript code for the library or module.
# sModule	The library/module name to process		NOTE: this value needs to be in CamelCase!
# idModules	The DB row id of the library/module to process
# sType		Defines which type of Javascript to generate: library, module
	global $__sInfo,$_LinkDB;

	# 1. Obtain all the module javascript
	#    https://stackoverflow.com/questions/31743348/mysql-select-with-if-statement-and-like-operator
	$__sInfo['error'] = "Failed to obtain the Javascript for the requested module/library in the database.";
	$__sInfo['command'] = "
		SELECT
			tblActions.id,
			tblActions.sName AS sAction,
			COUNT(tblParameters.id) AS nParameters,
			COUNT(IF(tblParameters.sDefault<>'',null,tblParameters.sDefault)) AS nMandatory,
			IF(GROUP_CONCAT(tblParameters.sName SEPARATOR ',') LIKE '%callback%','1','0') AS bCallback,
			tblModuleJS.sCode AS sModuleHeader,
			tblActionJS.sCode AS sActionHeader
		FROM
			".DB_PRFX."ModuleMaker_Actions tblActions
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Parameters tblParameters ON tblActions.id=tblParameters.fkActions AND tblParameters.bDisabled=0
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Code tblActionJS ON tblActions.fkCode_HeaderJS=tblActionJS.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Modules tblModules ON tblActions.fkModules=tblModules.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Code tblModuleJS ON tblModules.fkCode_HeaderJS=tblModuleJS.id
		WHERE
			tblActions.fkModules=".$idModules." AND tblActions.bDisabled=0
		GROUP BY
			tblActions.sName";
	$__sInfo['values'] = 'None';
	$Actions = $_LinkDB->query($__sInfo['command']);

	# 2. Check if there are any actions to process
	if ($Actions->num_rows === false || $Actions->num_rows == 0) { return ''; }			# if there are NO saved Actions, then return a blank value
	$action = $Actions->fetch_assoc();								# otherwise grab the first record so we can print the file header

	# 3. Create the Javascript header
	$JS = $action['sModuleHeader'] .
		"\n\n" .
		"// -- Global Variables --\n\n";

	$bAJAX = false;						# to determine if we're dealing with a module/library utilizing ajax
	$Actions->data_seek(0);						# reset the record pointer back to the first record in the results list to re-process below
	while ($action = $Actions->fetch_assoc()) {		# cycle all the matching code
		if (! is_null($action['sPHP'])) {		#   if we have accompanying PHP, then...
			$bAJAX = true;				#      indicate we'll be using ajax in this module/library
			break;					#      break from the loop
		}
	}
#file_put_contents('debug.txt', "10\n", FILE_APPEND);

	if ($bAJAX) {
		$JS .= "var _o".$sModule.";					// used for this modules' AJAX communication\n" .
			"var _n".$sModule."Timeout = 0;				// used to acknowledge the module's html/css has loaded so any preliminary initialization javascript calls can start\n" .
			"var _s".$sModule."Prior = '';				// the prior action that was attempted but failed (e.g. the server was busy, so re-attempt previous action)\n";
	}
// LEFT OFF - fill in this section with custom variables from the UI
	$JS .= "\n\n\n\n" .
		"// -- ".$sModule." API --\n\n" .
		"function ".$sModule."(sAction) {\n\n";

	if ($sType == 'library') {
		$JS .= "	// local variable assignments\n" .
			"	var mRequirements = true;									// used to indicate each function meets their requirements to run\n" .
			"	var mCallback = null;										// the callback to perform\n" .
			"	var bCallback = false;										// whether a callback needs to be performed; NOTE: this is set WITHIN each function\n" .
			"\n" .
			"	switch(sAction) {\n";

		# cycle through the actions here
		$Actions->data_seek(0);						# reset the record pointer back to the first record in the results list to re-process below
		while ($action = $Actions->fetch_assoc()) {
			$JS .= "\t\tcase \"".$action['sName']."\":\n";
			if ($action['nMandatory'] > 0)
				{ $JS .= "\t\t\tif (arguments.length < ".$action['nMandatory'].") { mRequirements = false; } else { mRequirements = ".$action['nMandatory']."; }\n"; }
			if ($action['bCallback'])
				{ $JS .= "\t\t\tif (arguments.length > ".$action['nParameters'].") { mCallback = arguments[".$action['nParameters']."]; }\n"; }
			$JS .= "\t\t\tbreak;\n\n\n";
		}

		$JS .= "\t\tdefault:\n" .
			"\t\t\tProject('Popup','fail',\"ERROR: ".$sModule."('\"+sAction+\"') is not a valid action for the function API.\");\n" .
			"\t\t\treturn false;\n" .
			"	}\n" .
			"\n" .
			"	// sanity checks\n" .
			"	if (typeof mRequirements == 'boolean' && ! mRequirements) {					// first check if the mandatory parameter count is met\n" .
			"		alert(\"ERROR: ".$sModule."('\"+sAction+\"') was called without the sufficent number of parameters.\");\n" .
			"		return false;\n" .
			"	} else if (typeof mRequirements == 'number') {							// second check if those mandatory parameters have an actual value\n" .
			"		for (let i=0; i<mRequirements; i++) {\n" .
			"			if (arguments[i] == '') {\n" .
			"				alert(\"ERROR: ".$sModule."('\"+sAction+\"') was called with mandatory parameter #\"+i+\" being blank.\");\n" .
			"				return false;\n" .
			"			}\n" .
			"		}\n" .
			"	}\n" .
			"\n" .
			"	// lets perform some work!\n" .
			"	switch(sAction) {\n" .
			"\n\n" .
			"		// --- LIBRARY ACTIONS ---\n" .
			"\n\n";
	} else if ($sType == 'module') {
		$JS .= "\n\n" .
			"		// --- STARTUP ACTIONS ---\n" .
			"\n\n" .
			"		// Initializes the UI\n" .
			"		case 'Initialize':											// WARNING: the 'A' and 'T' values are capitalized!\n" .
			"			if (! document.getElementById('oTitle_".$sModule."')){						// if the HTML/css side hasn't loaded yet, then...\n" .
			"				if (_n".$sModule."Timeout == 30) {							//   check if we've met the 30 second timeout threshold\n" .
			"					_n".$sModule."Timeout == 0;							//   reset the value\n" .
			"					Project('Popup','fail',\"The HTML file for the module could not be loaded. Please contact support for assistance.\");	//   relay the error to the end user\n" .
			"					return false;									//   exit since we can't use this module under these conditions\n" .
			"				}\n" .
			"\n" .
			"				// if we've made it here, the modules' html hasn't yet loaded, so let wait a second and try again\n" .
			"				_n".$sModule."Timeout++;								// increase the timeout counter by one for each failed attempt\n" .
			"				setTimeout(".$sModule."(sAction,Callback),1000);\n" .
			"				return false;										// in any case, exit this function to prevent JS problems!\n" .
			"			}\n" .
			"\n";
# REMOVED 2025/09/15 - none of these are used any longer
#			"			MESSAGE = 1;				// so we can render any returned messages to the UI instead of an alert() call (see _ajax.js)\n";
#			"			_sModuleMakerPrior = sAction;		// set the action that we are attempting\n";
#			"\n";
		$JS .= "			Ajax('Call',_o".$sModule.",_sUriProject+'code/".$sModule.".php','!'+sAction+'!,>Module<,(sUsername),(sSessionID)','',function(){".$sModule."('s_'+sAction,Callback);});\n" .
			"			break;\n" .
			"		case 's_Initialize':		// success!\n";
// LEFT OFF - fill in this section with custom variables from the UI
//		- is it possible to cycle all the <select>'s and check if their "element.options[element.selectedIndex].selected == true"?  if this is false for 'default selections', then we can set selectedIndex=-1 so that unspecified selected options of <select>'s defaults to no selection at all. alternatively we can establish another data-deselect attribute...
//		- cycle all the tabs to check if a 'History' is present and call it to be loaded here
# REMOVED 2025/09/15 - none of these are used any longer
#			"			// reset the (form) objects\n";
#			"			_sModuleMakerPrior = '';		// remove the action we were attempting now that we've achieved success\n";
#			"			MESSAGE = 0;				// turn this back off now that we're done\n";
		$JS .= "			break;\n" .
			"\n\n\n\n\n\n\n\n\n\n";
	}

	# 4. Create each Javascript action using order of operations code
# REMOVED 2025/09/20 - we put a check at the top for this
#	if ($Actions->num_rows > 0) {			# if there are saved Actions, then...
#file_put_contents('debug.txt', "inside code!\n", FILE_APPEND);
		# cycle through the actions here
		$Actions->data_seek(0);						# reset the record pointer back to the first record in the results list to re-process below
		while ($action = $Actions->fetch_assoc()) {
			# 'GROUP_CONCAT() AS sValues' Explained:
			# if there is a hard coded "sValue", then we need to surround it with (double) quotes (epochs [e], object names [O], strings [s])  -OR-  pass directly (booleans [b], events [E], functions [f], numbers [n], objects [o])
			# if there is an object reference, then directly pass the object [o] or its id [O]  -OR-  the objects value (booleans [b], epochs [e], numbers [n], strings [s])	    NOTE: can NOT pass: events [E], functions [f]
			# otherwise use the sDefault value if there is NOT a fkObjects value  -OR-  null if none of that matches (since the parameter should be optional)
			# NOTE: the nInline column determines if this is Custom Code or an Action (with or without parameters)
			# https://stackoverflow.com/questions/5064977/detect-if-value-is-number-in-mysql
			$__sInfo['error'] = "Failed to obtain the Javascript for the requested module in the database.";
			$__sInfo['command'] = "
				SELECT
					tblOperations.id,
					IF(tblCode.sCode<>'',tblCode.sCode,tblActions.sName) AS sCode,
					GROUP_CONCAT(
						IF(tblValues.sValue<>'',
							CASE
								WHEN tblParameters.sDataType='e' THEN CONCAT(\"'\",tblValues.sValue,\"'\")
								WHEN tblParameters.sDataType='O' THEN CONCAT(\"'\",tblValues.sValue,\"'\")
								WHEN tblParameters.sDataType='s' THEN CONCAT('\"',tblValues.sValue,'\"')
								ELSE tblValues.sValue
							END,
							IFNULL(
								IF(tblValues.fkObjects<>0,
									CASE
										WHEN tblParameters.sDataType='o' THEN CONCAT(\"document.getElementById('\",tblObjects.sName,\"')\")
										WHEN tblParameters.sDataType='O' THEN CONCAT(\"'\",tblObjects.sName,\"'\")
										ELSE CONCAT(\"document.getElementById('\",tblObjects.sName,\"').value\")
									END,
									tblParameters.sDefault
								),
								null
							)
						)
						ORDER BY tblParameters.nIndex SEPARATOR ','
					) AS sValues,
					IF(tblCode.sCode<>'',null,tblOperations.bInline) AS bInline
				FROM
					".DB_PRFX."ModuleMaker_Operations tblOperations
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id AND tblActions.bDisabled=0
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Parameters tblParameters ON tblActions.id=tblParameters.fkActions AND tblParameters.bDisabled=0
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Values tblValues ON tblOperations.id=tblValues.fkOperations AND tblParameters.id=tblValues.fkParameters
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Objects tblObjects ON tblValues.fkObjects=tblObjects.id
				WHERE
					tblOperations.fkActions_Parent=".$action['id']." AND tblOperations.sScript='JS' AND tblOperations.bDisabled=0
				GROUP BY
					tblOperations.id
				ORDER BY
					tblOperations.nIndex ASC";
# UPDATED 2025/09/12
#					tblOperations.id,
#					IF(tblCode.sCode<>'',tblCode.sCode,tblActions.sName) AS sCode,
#					GROUP_CONCAT(tblParameters.sName ORDER BY tblParameters.nIndex ASC SEPARATOR ',') AS sParameters,
#					GROUP_CONCAT(
#						...
#					) AS sValues,
#					tblOperations.bInline
			$__sInfo['values'] = 'None';
			$Operations = $_LinkDB->query($__sInfo['command']);

			$JS .= "\t\t".$action['sActionHeader'] .
				"\t\tcase '".$action['sName']."':\n";

			if ($Operations->num_rows > 0) {			# if there are saved Operations, then...
				while ($operation = $Operations->fetch_assoc()) {
if (1 == 0) {
# NOTE: the enclosed code has been moved into _Database.js
					switch($operation['sCode']) {
						// NOTE: these are for pre-defined Custom Code for Modules, NOT libraries
						case 'Load':
# ACTION('Load',sTab,sGroup,sType,oID,oDisable='',nOffset=0)
# sTab		the name of the tab containing to information to retrieve
# sGroup	defines the group name receiving the results (e.g. History, Contacts, Inventory)		<-- this corresponds to the <form> name in the module's tab that will be receiving the data	<form id='sGroup_MODULE'>
# sType		defines the type of target: List (e.g. History/Contacts), Record (e.g. Invoice/Asset)		<-- 'List' says to load all records for the group, 'Record' says to load a specific record in the group
# oID		object containing the id of the record to delete (e.g. <textbox> or <option value>)		<-- the database row id of the record to load (if sType==Record; blank/null otherwise)
# oDisable	object to disable while the ajax is working
# nOffset	the <option> offset to prevent processing this (e.g. if oID=<listbox> and <option 0>='Select...')
							$JS .= "\t\t\t// perform some safety checks\n" .
								"\t\t\tif (arguments[1] == '') {\n" .
								"\t\t\t\tProject(_sProjectUI,'fail',\"You must include the tab name to load the results into.\");\n" .
								"\t\t\t\treturn false;\n" .
								"\t\t\t}\n" .
								"\t\t\tif (arguments[2] == '') {\n" .
								"\t\t\t\tProject(_sProjectUI,'fail',\"You must include the group name to load the results into.\");\n" .
								"\t\t\t\treturn false;\n" .
								"\t\t\t}\n" .
								"\t\t\tif (arguments[3] != 'List' || arguments[3] != 'Record') {\n" .
								"\t\t\t\tProject(_sProjectUI,'fail',\"An illegal value has been passed for the loading type.\");\n" .
								"\t\t\t\treturn false;\n" .
								"\t\t\t}\n" .
								"\t\t\tvar oID = (typeof arguments[4] === 'object') ? arguments[4] : document.getElementById(arguments[4])\n" .
								"\t\t\t// if we're dealing with a listbox|combobox, then...\n" .
								"\t\t\tif (oID.type == 'select-one' || oID.type == 'select-multiple'))\n" .
								"\t\t\t\t{ if (oID.selectedIndex < arguments[6]) {return false;} }		// exit if the user clicked 'Select...' or 'New...'\n" .
								"\t\t\t// otherwise we're dealing with a textbox|textarea|password, so...\n" .
								"\t\t\telse\n" .
								"\t\t\t\t{ if (oID.value == '') {return false;} }				// exit if the user tried submitting a blank value\n" .
								"\n" .
								"\t\t\tif (arguments[5] == '') { var oDisable = ''; }	// if there's no object to disable...\n" .
								"\t\t\telse { var oDisable = (typeof arguments[5] === 'object') ? arguments[5] : document.getElementById(arguments[5]); }	// otherwise assign a value to the variable\n" .
								"\n" .
								"\t\t\tvar sType = (arguments.length < 6) ? 'Record' : arguments[5];\n" .
								"\n" .
								"\t\t\tvar oTabs = document.getElementById('ulTabs_".$sModule."').getElementsByTagName('li');\n" .
								"\t\t\tvar sTabs = '';\n" .
								"\t\t\tfor (var i=0; i<oTabs.length; i++) { \$sTabs += (sTabs=='' ? '' : '|') + (oTabs[i].innerHTML != '&#9776;' ? oTabs[i].innerHTML : 'LIST'); }\n" .
								"\n" .
								"\t\t\tAjax('Call',_o".$sModule.",_sUriProject+'code/".$sModule.".php','!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&sTabs='+escape(sTabs)+'&sTab='+arguments[1]+'&sGroup='+arguments[2]+'&sType='+arguments[3]+'&id='+oID.value,oDisable,function(){".$sModule."('s_'+sAction,oID,sType,mCallback);});\n" .
								"\t\t\tbreak;\n" .

								"\t\tcase 's_".$action['sName']."':		// success!\n" .
								"\t\t\tvar T = (arguments[2] =='Record') ? XML.getElementsByTagName('tab') : XML.getElementsByTagName('group');\n" .
								"\t\t\tfor (var i=0; i<T.length; i++) {			// cycle each target (tab or group) to process the returned values\n" .
								"\t\t\t\tvar F = T[i].getElementsByTagName('field');\n" .
								"\t\t\t\tfor (var j=0; j<F.length; j++) {			// cycle each field of the tab/group to populate the values\n" .
								"\t\t\t\t\tvar oElement = document.getElementById(F[j].getAttribute('sName'));\n" .
								"\t\t\t\t\tswitch(oElement) {\n" .
								"\t\t\t\t\t\tcase 'checkbox':				// checkbox\n" .
								"\t\t\t\t\t\tcase 'radio':				// radio button\n" .
								"\t\t\t\t\t\t\toElement.checked = (F[j].getAttribute('sValue') == 0) ? false : true;\n" .
								"\t\t\t\t\t\t\tbreak;\n" .
								"\t\t\t\t\t\tcase 'select-one':				// combobox/listbox\n" .
								"\t\t\t\t\t\tcase 'select-multiple':\n" .
								"\t\t\t\t\t\t\tif (oElement.size == 1) {		//   if we're selecting an <option> in a listbox, then...\n" .
								"\t\t\t\t\t\t\t\tListbox('SelectOption',oElement,F[j].getAttribute('sValue'));\n" .
								"\t\t\t\t\t\t\t} else {					//   otherwise we're populating a list (e.g. Contacts), so...\n" .
								"\t\t\t\t\t\t\t\tvar I = F[j].getElementsByTagName('item');\n" .
								"\t\t\t\t\t\t\t\tfor (var k=0; k<I.length; k++)			//   cycle each returned item to add an <option> to the combobox\n" .
								"\t\t\t\t\t\t\t\t\t{ Listbox('AddOption',oElement,I[k].getAttribute('sValue'),I[k].getAttribute('sText'),I[k].getAttribute('sOptgroup'),I[k].getAttribute('sClasses')); }\n" .
								"\t\t\t\t\t\t\t}\n" .
								"\t\t\t\t\t\t\tbreak;\n" .
								"\t\t\t\t\t\tcase 'span':				// infobox\n" .
								"\t\t\t\t\t\t\toElement.innerHTML = F[j].getAttribute('sValue');\n" .
								"\t\t\t\t\t\t\tbreak;\n" .
								"\t\t\t\t\t\tcase 'input':				// textbox\n" .
								"\t\t\t\t\t\tcase 'textarea':				// textarea\n" .
								"\t\t\t\t\t\t\toElement.value = F[j].getAttribute('sValue');\n" .
								"\t\t\t\t\t\t\tbreak;\n" .
								"\t\t\t\t\t\tcase 'table':				// table\n" .
								"\t\t\t\t\t\t\tvar TBL = F[j].getElementsByTagName('sName');\n" .
								"\t\t\t\t\t\t\tvar I = F[j].getElementsByTagName('item');\n" .
								"\t\t\t\t\t\t\tfor (var k=0; k<I.length; k++) {		// cycle each option of the list to add the values\n" .
								"\t\t\t\t\t\t\t\tvar oRow0 = TBL.insertRow(-1);		// insert a new row at the end of the table\n" .
								"\t\t\t\t\t\t\t\tvar oCells = new Array();			// create an array for each cell in the row\n" .
								"\t\t\t\t\t\t\t\tvar oCell;					// create a variable to store any separated cell\n";
# REMOVED 2025/09/13 - RETAIN this for the moment until the code can be tested to ensure we do NOT need to perform the commented out steps
#								"\t\t\t\t\t\t\t\tvar oTexts = new Array();			// do the same for text nodes\n" .
#								"\t\t\t\t\t\t\t\tvar oText;\n" .
							$JS .= "\t\t\t\t\t\t\t\tvar nCount = I[k].attributes.length;		// store the number of columns the rows will have\n" .
								"\t\t\t\t\t\t\t\tif (F[j].getElementsByTagName('sSeparate') != '') {\n" .
								"\t\t\t\t\t\t\t\t\tvar oRow1 = t.insertRow(-1);\n" .
								"\t\t\t\t\t\t\t\t\tnCount--;					// remove one from the count since one cell will be on a line by itself\n" .
								"\t\t\t\t\t\t\t\t}\n" .
								"\n" .
								"\t\t\t\t\t\t\t\t// Create the cells for the iterated row\n" .
								"\t\t\t\t\t\t\t\tfor (var l=0; l<nCount; l++)\n" .
								"\t\t\t\t\t\t\t\t\t{ oCells.push(oRow0.insertCell(l)); }\n" .
								"\t\t\t\t\t\t\t\tif (I[k].attributes.length > nCount) { oCell = oRow1.insertCell(0); }	// if we separated a cell, then store it\n" .
								"\n";
# REMOVED 2025/09/13 - RETAIN this for the moment until the code can be tested to ensure we do NOT need to perform the commented out steps
#								"\t\t\t\t\t\t\t\t// Create text for each cell in the row\n" .
#								"\t\t\t\t\t\t\t\tfor (var l=0; l<nCount; l++)\n" .
#								"\t\t\t\t\t\t\t\t\t{ oTexts.push(document.createTextNode(I[k].getAttribute('sColumn'+l))); }\n" .
#								"\t\t\t\t\t\t\t\tif (I[k].attributes.length > nCount) { oText = document.createTextNode(I[k].getAttribute('sColumn'+(l+1))); }	// if we separated a cell, then store its text\n" .
#								"\n" .
							$JS .= "\t\t\t\t\t\t\t\t// Merge all the above components together\n" .
								"\t\t\t\t\t\t\t\tfor (var l=0; l<nCount; l++) {\n" .
								"\t\t\t\t\t\t\t\t\toCells[l].className = I[k].getAttribute('sClasses'+l);\n" .
								"\t\t\t\t\t\t\t\t\tif (F[j].getAttribute('sDescription') == 'sColumn'+l && I[k].firstChild)	// if there is a description, then...\n" .
								"\t\t\t\t\t\t\t\t\t\t{ oCells[l].innerHTML = I[k].firstChild.data.replace(/\\r\\n|\\r|\\n/g,'<br />'); }\n" .
								"\t\t\t\t\t\t\t\t\telse					// otherwise it's just simple text in the cell, so...\n" .
								"\t\t\t\t\t\t\t\t\t\t{ oCells[l].innerHTML = I[k].getAttribute('sColumn'+l); }\n" .
								"\t\t\t\t\t\t\t\t}\n" .
								"\t\t\t\t\t\t\t\tif (I[k].attributes.length > nCount) {	// if we separated a cell, then...\n" .
								"\t\t\t\t\t\t\t\t\tif (I[k].firstChild)			//   if there is a description, then...\n" .
								"\t\t\t\t\t\t\t\t\t\t{ oCell.innerHTML = I[k].firstChild.data.replace(/\\r\\n|\\r|\\n/g,'<br />'); }\n" .
								"\t\t\t\t\t\t\t\t\telse					//   otherwise it's just simple text in the cell, so...\n" .
								"\t\t\t\t\t\t\t\t\t\t{ oCell.innerHTML = I[k].getAttribute('sColumn'+(l+1)); }\n" .
								"\t\t\t\t\t\t\t\t}\n" .
								"\t\t\t\t\t\t\t}\n" .
								"\t\t\t\t\t\t\tbreak;\n" .
								"\t\t\t\t\t}\n" .
								"\t\t\t\t}\n" .
								"\t\t\t}\n";
							break;
# DEV NOTE: this needs to be returned from php like:
#	<tab name='General'>
#		<field sName='sName' sValue='dave' />						<-- this way we know to document.getElementById('').value = ?
#		<field sName='sAddressLine1' sValue='1234 road name' />				<-- this way we know to document.getElementById('').value = ?
#		<field sName='sGender' sValue='male' />						<-- this way we know to Listbox('SelectOption')
#		<field sName='nSickLeave' sValue='48 hours' />					<-- this way we know to document.getElementById('').innerHTML = ?
#		<field sName='sContacts'>							<-- this way we know to cycle calling Listbox('AddOption')
#			<item sText='Joan Jet' sValue='123-456-7890' sOptgroup='' sClasses='' sTag='' />
#			<item sText='Paul Simon' sValue='234-567-8901' sOptgroup='' sClasses='' sTag='selected' />	<-- the 'sTag' indicates that this <option> needs to be selected
#			...
#		<field>
#		<field sName='oHistory' sSeparate='sColumn5' sDescription='sColumn2'>			<-- this way we know all the columns to add to the table
#												    NOTES:
#													- the 'sSeparate' tag means that column5 needs to be on its own line (see the assetmanagement history loading as an example for this)
#													- the 'sDescription' tag means that one of the inner columns (instead of the last column) needs to pull it's text from the item.firstChild.data (e.g. the description for an invoice item); if this is blank, but sSeparate isn't, then the last column can use .firstChild.data
#			<item sColumn1='1234' sClasses1='col1 center' sColumn2='check' sClasses2='col2 left' sColumn3='2025/04/05' sClasses3='col3 right' sColumn4='$400.00' sClasses4='col4' sClasses5='col5 justify'>
#				this is the description of the item; NOTE: that this is sColumn5 (but can also be the column specified by 'sDescription' as to which column this information needs to be placed in)
#			</item>
#			...
#		<field>
#	</tab>
#	<tab name='Notes'>
#		...
#	</tab>
#	...
# -OR-
#	<group>
#		<field sName='oContacts'>							<-- this must be present so the javascript works correctly between the two types
#			<item sText='Bob Lennon' sValue='1234' />
#			<item sText='Charles Smith' sValue='2345' />
#		</field>
#	</group>
# -OR-
#	<group>											<-- this is the name of the table (e.g. oList_WorkOrders)
#		<field sName='oList' sSeparate='sColumn5' sDescription='sColumn2'>		<-- this way we know all the columns to add to the table
#												    NOTES:
#													- the 'sSeparate' tag means that column5 needs to be on its own line (see the assetmanagement history loading as an example for this)
#													- the 'sDescription' tag means that one of the inner columns (instead of the last column) needs to pull it's text from the item.firstChild.data (e.g. the description for an invoice item); if this is blank, but sSeparate isn't, then the last column can use .firstChild.data
#			<item sColumn1='1234' sClasses1='col1 center' sColumn2='check' sClasses2='col2 left' sColumn3='2025/04/05' sClasses3='col3 right' sColumn4='$400.00' sClasses4='col4' sClasses5='col5 justify'>
#				this is the description of the item; NOTE: that this is sColumn5 (but can also be the column specified by 'sDescription' as to which column this information needs to be placed in)
#			</item>
#			...
#		<field>
#	</group>
						case 'Save':
# ACTION('Save',oTarget,oDisable,sForm,sName='')
# oTarget	object containing the id of the record to delete (e.g. <textbox> or <option value>)
# oDisable	object to disable while the ajax is working
# sForm		defines the <form> name of objects to process
# sName		defines the name of the new item being CREATED (this is blank when UPDATING)
							$JS .= "\t\t\t// perform some safety checks\n" .
								"\t\t\tvar oTarget = (typeof arguments[1] === 'object') ? arguments[1] : document.getElementById(arguments[1])\n" .
								"\t\t\tvar sName = (arguments.length < 5) ? '' : arguments[4];\n" .
								"\t\t\tvar oElements = document.forms[arguments[3]].elements;\n" .
								"\t\t\tfor (var i=0; i<oElements.length; i++) {			// cycle each element in the group to check for mandatory values\n" .
								"\t\t\t\tif (oElements[i].hasAttribute('data-mandatory')) {		// if the iterated element must have a value, then check that it does!\n" .
								"\t\t\t\t\t// this is for blank textboxes|textareas|passwords, 'Select...' listboxes|comboboxes\n" .
								"\t\t\t\t\tif (oElements[i].value == '') {\n" .
								"\t\t\t\t\t\tProject(_sProjectUI,'fail',\"The '\"+oElements[i].getAttribute('data-description')+\"' field can not have a blank or unselected value.\");\n" .
								"\t\t\t\t\t\treturn false;\n" .
								"\t\t\t\t\t// these are for blank or duplicate 'New...' listboxes|comboboxes\n" .
								"\t\t\t\t\t} else if (oElements[i].value == '+' && sName == '') {\n" .
								"\t\t\t\t\t\tProject(_sProjectUI,'fail',\"You must enter a value before saving a new entry for the '\"+oElements[i].getAttribute('data-description')+\"' field.\");\n" .
								"\t\t\t\t\t\treturn false;\n" .
								"\t\t\t\t\t} else if (oElements[i].value == '+' && Listbox('CheckOption',oTarget,sName,'text')) {\n" .
								"\t\t\t\t\t\tProject(_sProjectUI,'fail',\"An entry with that value already exists in the '\"+oElements[i].getAttribute('data-description')+\"' field.\");\n" .
								"\t\t\t\t\t\treturn false;\n" .
								"\t\t\t\t\t}\n" .
								"\t\t\t\t}\n" .
								"\n" .
								"\t\t\t\t// this is for textboxes|textareas|passwords\n" .
								"\t\t\t\tif (oElements[i].hasAttribute('data-validate'))	// NOTE: this will also check any associated 'new' textbox (e.g. sModule)\n" .
								"\t\t\t\t\t{ if (! Security('Validate',oElements[i],oElements[i].getAttribute('data-validate'),oElements[i].getAttribute('data-description'))) {return false;} }\n" .
								"\t\t\t}\n" .
								"\n" .
								"\t\t\tif (arguments[2] == '') { var oDisable = ''; }	// if there's no object to disable...\n" .
								"\t\t\telse { var oDisable = (typeof arguments[2] === 'object') ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable\n" .
								"\n" .
								"\t\t\tvar id = (oTarget.value == '+') ? '%2B' : escape(oTarget.value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error\n" .
								"\n" .
								"\t\t\tAjax('Call',_oModuleMaker,_sUriProject+'code/".$sModule.".php','!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id,oDisable,function(){ModuleMaker('s_'+sAction,oTarget,sName,mCallback);},null,null,null,arguments[3]);\n" .
								"\t\t\tbreak;\n" .
								"\t\tcase 's_".$action['sName']."':		// success!\n" .
								"\t\t\t// send a notification to the user\n" .
								"\t\t\tProject(_sProjectUI,'succ');\n" .
								"\n" .
								"\t\t\tif (DATA.hasOwnProperty('id')) {	// if we are creating a record, then...\n" .
								"\t\t\t\t// if we dealing with a listbox|combobox, then...\n" .
								"\t\t\t\tif (arguments[1].type == 'select-one' || arguments[1].type == 'select-multiple'))\n" .
								"\t\t\t\t\t{ Listbox('AddOption',arguments[1], DATA['id'], arguments[2]); }			// add the new entry to the listbox\n" .
								"\t\t\t\t// otherwise we're dealing with a textbox|textarea|password, so...\n" .
								"\t\t\t\telse\n" .
								"\t\t\t\t\t{ arguments[1].value = DATA['id']; }\n" .
								"\t\t\t} else {				// otherwise we are updating a record, so...\n" .
								"\t\t\t\tif (arguments[1].type == 'select-one' || arguments[1].type == 'select-multiple'))\n" .
								"\t\t\t\t\t{ Listbox('ReplaceOption',arguments[1],arguments[1].value,arguments[2]); }	// replace the old value with the new one\n" .
								"\t\t\t\t}\n" .
								"\t\t\t}\n" .
								"\n" .
								"\t\t\t// perform some cleanup\n" .
								"\t\t\tif (DATA.hasOwnProperty('id')) { delete DATA['id']; }		// to prevent contamination between calls\n" .
								"\t\t\tbreak;\n";
							break;
						case 'Delete':
						case 'Disable':
# ACTION('Disable',oTarget,oDisable,nOffset=0)
# oTarget	object containing the id of the record to delete (e.g. <textbox> or <option value>)
# oDisable	object to disable while the ajax is working
# nOffset	the <option> offset to prevent processing this (e.g. if oTarget=<listbox> and <option 0>='Select...')
							$JS .= "\t\t\t// perform some safety checks\n" .
								"\t\t\tvar oTarget = (typeof arguments[1] === 'object') ? arguments[1] : document.getElementById(arguments[1])\n" .
								"\t\t\t// if we're dealing with a listbox|combobox, then...\n" .
								"\t\t\tif (oTarget.type == 'select-one' || oTarget.type == 'select-multiple'))\n" .
								"\t\t\t\t{ if (oTarget.selectedIndex < arguments[3]) {return false;} }\n" .
								"\t\t\t// otherwise we're dealing with a textbox|textarea|password, so...\n" .
								"\t\t\telse\n" .
								"\t\t\t\t{ if (oTarget.value == '') {return false;} }\n" .
								"\n" .
								"\t\t\tif (arguments[2] == '') { var oDisable = ''; }	// if there's no object to disable...\n" .
								"\t\t\telse { var oDisable = (typeof arguments[2] === 'object') ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable\n" .
								"\n" .
								"\t\t\tAjax('Call',_o".$sModule.",_sUriProject+'code/".$sModule.".php','!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+oTarget.value,oDisable,function(){".$sModule."('s_'+sAction,oTarget,mCallback);});\n" .
								"\t\t\tbreak;\n" .
								"\t\tcase 's_".$action['sName']."':		// success!\n" .
								"\t\t\t// send a notification to the user\n" .
								"\t\t\tProject(_sProjectUI,'succ');\n" .
								"\n" .
								"\t\t\t// delete the selected item from the list\n" .
								"\t\t\tif (oTarget.type == 'select-one' || oTarget.type == 'select-multiple'))\n" .
								"\t\t\t\t{ Listbox('RemoveOption',arguments[1]); }\n";
							break;
						default:
							if (is_null($operation['sValues']) && is_null($operation['bInline']))		# NOTE: null values here means it is some type of Custom Code, so...
								{ $JS .= "\t\t\t".$operation['sCode']."\n"; }
							else										# or it is a call to another Action, so...
								{ $JS .= $operation['sCode']."(".(is_null($operation['sValues']) ? '' : $operation['sValues']).")".($operation['bInline'] ? '' : ";\n"); }
					}
}
if (is_null($operation['sValues']) && is_null($operation['bInline']))		# NOTE: null values here means it is some type of Custom Code, so...
	{ $JS .= "\t\t\t".$operation['sCode']."\n"; }
else										# or it is a call to another Action, so...
	{ $JS .= $operation['sCode']."(".(is_null($operation['sValues']) ? '' : $operation['sValues']).")".($operation['bInline'] ? '' : ";\n"); }
				}
			}
			$JS .= "\t\t\tbreak;\n\n\n\n\n";
		}
#file_put_contents('debug.txt', "11\n", FILE_APPEND);
#	}

	return $JS;
}




function ProcessPHP($sModule,$idModules,$sTab,$sType='module') {
# Generates the PHP code for the library or module.
# sModule	The library/module name to process		NOTE: this value needs to be in CamelCase!
# idModules	The DB row id of the library/module to process
# sTab		The tab name to process			NOTE: this can be blank if sType=='buttons'
# sType		Defines which type of PHP to generate: library, module
	global $__sInfo,$_LinkDB;

	# 1. Obtain all the module javascript
	#    https://stackoverflow.com/questions/31743348/mysql-select-with-if-statement-and-like-operator
	$__sInfo['error'] = "Failed to obtain the PHP for the requested module/library in the database.";
	$__sInfo['command'] = "
		SELECT
			tblActions.id,
			tblActions.sName AS sAction,
			COUNT(tblParameters.id) AS nParameters,
			COUNT(IF(tblParameters.sDefault<>'',null,tblParameters.sDefault)) AS nMandatory,
			IF(GROUP_CONCAT(tblParameters.sName SEPARATOR ',') LIKE '%callback%','1','0') AS bCallback,
			tblModulePHP.sCode AS sModuleHeader,
			tblActionPHP.sCode AS sActionHeader
		FROM
			".DB_PRFX."ModuleMaker_Actions tblActions
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Parameters tblParameters ON tblActions.id=tblParameters.fkActions AND tblParameters.bDisabled=0
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Code tblActionPHP ON tblActions.fkCode_HeaderPHP=tblActionPHP.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Modules tblModules ON tblActions.fkModules=tblModules.id
		LEFT JOIN
			".DB_PRFX."ModuleMaker_Code tblModulePHP ON tblModules.fkCode_HeaderPHP=tblModulePHP.id
		WHERE
			tblActions.fkModules=".$idModules." AND tblActions.bDisabled=0
		GROUP BY
			tblActions.sName";
	$__sInfo['values'] = 'None';
	$Actions = $_LinkDB->query($__sInfo['command']);

	# 2. Check if there are any actions to process
	if ($Actions->num_rows === false || $Actions->num_rows == 0) { return ''; }			# if there are NO saved Actions, then return a blank value
	$action = $Actions->fetch_assoc();								# otherwise grab the first record so we can print the file header

	# 3. Create the PHP header
	$PHP = $action['sModuleHeader'] .
		"\n\n" .
		"# Constant Definitions\n" .
		"define('MODULE','".$sModule."');				# the name of this module (NOTE: this can be the same as the PROJECT constant in the envars.php file)\n" .
		"define('SCRIPT',basename(\$_SERVER['SCRIPT_NAME']));		# the name of this script (for tracing bugs and automated messages)\n" .
		"\n" .
		"# Module Requirements						  NOTE: MUST come below Module Constant Definitions\n" .
		"require_once('../../sqlaccess');\n" .
		"require_once('../data/_modules/ApplicationSettings/config.php');\n" .
		"require_once('_Project.php');\n" .
		"require_once('_Contact.php');\n" .
		"require_once('_Database.php');\n" .
		"require_once('_Security.php');\n" .
		"\n" .
		"# Start or resume the PHP session				  NOTE: gains access to \$_SESSION variables in this script\n" .
		"session_start();\n" .
		"\n\n\n\n" .
		"# format the dates in UTC\n" .
		"\$_ = gmdate('Y-m-d H:i:s',time());				# used this mannor so all the times will be the exact same (also see http://php.net/manual/en/function.gmdate.php)\n" .
		"\n" .
		"header('Content-Type: text/xml; charset=utf-8');\n" .
		"echo \"<?xml version='1.0' encoding='UTF-8'?>\n\n\";\n" .
		"\n\n\n\n" .
		"# Define general info for any error generated below\n" .
		"\$__sInfo['name'] = 'Unknown';\n" .
		"\$__sInfo['contact'] = 'Unknown';\n" .
		"\$__sInfo['other'] = 'n/a';\n" .
		"\n\n\n\n" .
		"# -- ".$sModule." API --\n" .
		"\n" .
		"switch(\$_POST['T']) {						# Process the submitted (T)arget\n" .
		"\n";

	# 4. Create each PHP action using order of operations code
	$Actions->data_seek(0);						# reset the record pointer back to the first record in the results list to re-process below
	while ($action = $Actions->fetch_assoc()) {
		# Write the PHP code to the publishing directory
		$__sInfo['error'] = "Failed to obtain the Javascript for the requested module in the database.";
		$__sInfo['command'] = "
			SELECT
				tblOperations.id,
				IF(tblCode.sCode<>'',tblCode.sCode,tblActions.sName) AS sCode
			FROM
				".DB_PRFX."ModuleMaker_Operations tblOperations
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id AND tblActions.bDisabled=0
			WHERE
				tblOperations.fkActions_Parent=".$action['id']." AND tblOperations.sScript='PHP' AND tblOperations.bDisabled=0";
		$__sInfo['values'] = 'None';
		$Operations = $_LinkDB->query($__sInfo['command']);

		# trailing parameters: -1 = no limit for replacement count, _EMPTY = don't return empty elements, _CAPTURE = don't strip anything from output array
		# https://stackoverflow.com/questions/4519739/split-camelcase-word-into-words-with-php-preg-match-regular-expression
		$s_Actions = preg_split('/(^[^A-Z]+|[A-Z][^A-Z]+)/',$s_Actions['sAction'],-1,PREG_SPLIT_NO_EMPTY|PREG_SPLIT_DELIM_CAPTURE);

		$PHP .= "    ".$action['sActionHeader'] .
			"    case '".$action['sName']."':\n";

		if ($Operations->num_rows > 0) {			# if there are saved Operations, then...
			while ($operation = $Operations->fetch_assoc()) {
if (1 == 0) {
# NOTE: the enclosed code has been moved into _Database.js
				switch($operation['sCode']) {
					// NOTE: these are for pre-defined Custom Code for Modules, NOT libraries
					case 'Load':
						# https://stackoverflow.com/questions/4432062/matching-tables-name-with-show-tables
						# SELECT column_name FROM information_schema.columns WHERE table_name='wb_Employees' ORDER BY ordinal_position
# ACTION('Load',sTab,sGroup,sType,oID,oDisable='',nOffset=0)								    the values that are being submitted from Javascript
# sTab		the name of the tab containing to information to retrieve
# sGroup	defines the group name receiving the results (e.g. History, Contacts, Inventory)		<-- this corresponds to the <form> name in the module's tab that will be receiving the data	<form id='sGroup_MODULE'>
# sType		defines the type of target: List (e.g. History/Contacts), Record (e.g. Invoice/Asset)		<-- 'List' says to load all records for the group, 'Record' says to load a specific record in the group
# oID		object containing the id of the record to delete (e.g. <textbox> or <option value>)		<-- the database row id of the record to load (if sType==Record; blank/null otherwise)


						$PHP .= "\t\t# validate all submitted data\n" .
							"\t\tif (! validate(\$_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }\n" .
							"\t\tif (! validate(\$_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }\n" .
							"\t\tif (! validate(\$_POST['sTabs'],128,'a-zA-Z|')) { exit(); }			# all the tabs in the module (pipe separated)\n" .
							"\t\tif (! validate(\$_POST['sTab'],24,'a-zA-Z')) { exit(); }				# the tab name to process\n" .
							"\t\tif (! validate(\$_POST['sGroup'],24,'a-zA-Z')) { exit(); }				# the group name within the tab to load\n" .
							"\t\tif (! validate(\$_POST['sType'],7,'{List|Record}')) { exit(); }			# determines if we're loading a History tab, Module Record (includes multiple tabs), or a Group (e.g. Contacts)\n" .
							"\t\tif (! validate(\$_POST['id'],20,'0-9')) { exit(); }				# specifies the module's history/record -OR- group id to load\n" .
							"\n" .
							"\t\t# load the users account info in the global variable\n" .
							"\t\tif (! loadUser(\$_nTimeout,\$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.\$_POST['sUsername'],'sid','s|'.\$_POST['sSessionID'])) { exit(); }\n" .
							"\n" .
							"\t\t# check that the submitting account has permission to access the module\n" .
							"\t\tif (! checkPermission('read')) { exit(); }\n" .
							"\n\n" .
							"\t\t# if we've made it here, the user is authorized to interact\n" .
							"\n" .
							"\t\tif (\$_POST['sType'] == 'List') {\n" .
							"\t\t\t# 1. Obtain the associated group items\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the items associated with the group in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT id FROM \".DB_PRFX.\"".$sModule."_\".\$_POST['sTab'].\" WHERE id=?\";\n" .
							"\t\t\t\$__sInfo['values'] = '[i] '.\$_POST['id'];\n" .
							"\t\t\t\$Items = \$_LinkDB->prepare(\$__sInfo['command']);\n" .
							"\t\t\t\$Items->bind_param('i', \$_POST['id']);\n" .
							"\t\t\t\$Items->execute();\n" .
							"\t\t\t\$Items = \$Items->get_result();\n" .
							"\n\n" .
							"\t\t\t# now write the XML to the clients browser\n" .
							"\t\t\techo \"<s>\\n\";\n" .
							"\t\t\techo \"   <xml>\\n\";\n" .
							"\t\t\techo \"	<group>\\n\";\n" .
							"\t\t\techo \"		<field sName='\".\$_POST['sGroup'].\"'>\\n\";\n" .
							"\t\t\twhile (\$item = \$Items->fetch_assoc()) {\n" .
# LEFT OFF - we need another parameter (maybe Tag) to specify the text
#	how the hell am i going to format the table? this may have to be done in javascript using data-column1='sName' data-column2='sExpires' in the <th> headers so that I would know what to do elsewhere ...
							"\t\t\t\techo \"	   <item sValue=\\\"\".\$item['id'].\"\\\" sText=\\\"\".\$group['sName'].\"\\\" />\\n\";\n" .
							"\t\t\t}\n" .
							"\t\t\techo \"		</field>\\n\";" .
							"\t\t\techo \"	</group>\\n\";" .
							"\t\t\techo \"   </xml>\\n\";\n" .
							"\t\t\techo \"</s>\";\n" .
							"\n" .
							"\t\t} else {\n" .
# LEFT OFF - get all the info to load a record (multiple tabs)
#	update database table names:
#	MODULE_GROUP					(this is only applicable to 'Application')
#	MODULE_TAB[_GROUP]				(e.g. Inventory_General_Discounts)	use the column names to determine which tables are involved with the relationship (look for 'fk*')
#	MODULE-RELATIONAL				(e.g. QuotesAndInvoices-Serials)	use the column names to determine which tables are involved with the relationship (look for 'fk*')

							"\t\t\t\$XML = '';\n" .
							"\t\t\t\$s_Tabs = explode('|', \$_POST['sTabs']);				# store all the tabs used in the module" .
							"\t\t\t\$sTable = DB_PRFX.'".$sModule."_'.\$_POST['sTab'].(\$_POST['sTab'] != \$_POST['sGroup'] ? '_'.\$_POST['sGroup'] : '');\n" .
							"\n" .
							"\t\t\t# 1. Obtain the module id\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the module id in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT id FROM \".DB_PRFX.\"ApplicationSettings_Modules WHERE name='".$sModule."'\";\n" .
							"\t\t\t\$__sInfo['values'] = 'None';\n" .
							"\t\t\t\$Modules = \$_LinkDB->query(\$__sInfo['command']);\n" .
							"\t\t\t\$module = \$Modules->get_result()->fetch_assoc();\n" .
							"\n";
							"\t\t\t# 2. Obtain all the modules tables\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the modules database tables in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT table_name AS sName FROM information_schema.tables WHERE table_name LIKE '\".DB_PRFX.\"".$sModule."\\_%' ORDER BY table_schema\";\n" .
							"\t\t\t\$__sInfo['values'] = 'None';\n" .
							"\t\t\t\$Tables = \$_LinkDB->query(\$__sInfo['command']);\n" .
							"\t\t\t\$Tables = \$Tables->get_result();\n" .
							"\n";
							"\t\t\t# 3. Check if there are any 'text' columns in the 'primary' table\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the table column types with the requested record in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT column_name FROM information_schema.columns WHERE table_name='\".\$sTable.\"' AND COLUMN_TYPE='text'\";\n" .
							"\t\t\t\$__sInfo['values'] = 'None';\n" .
							"\t\t\t\$Texts = \$_LinkDB->query(\$__sInfo['command']);\n" .
							"\t\t\t\$Texts = \$Texts->get_result();\n" .
							"\t\t\tif (\$Texts->num_rows === false || \$Texts->num_rows === 0) {		# if no records are found, then...\n" .
							"\t\t\t\t\$text='';\n" .
							"\t\t\t} else {									# otherwise store the column name (there should only be 1)\n" .
							"\t\t\t\t\$Texts = \$Texts->fetch_assoc();\n" .
							"\t\t\t\tforeach (\$Texts as \$key => \$value) { \$text = \$value; }\n" .
							"\t\t\t}\n" .
							"\t\t\t# 4. Obtain all the values of the requested record\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the fields associated with the requested record in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT * FROM \".\$sTable.\" WHERE id=? LIMIT 1\";\n" .
							"\t\t\t\$__sInfo['values'] = '[i] '.\$_POST['id'];\n" .
							"\t\t\t\$Fields = \$_LinkDB->prepare(\$__sInfo['command']);\n" .
							"\t\t\t\$Fields->bind_param('i', \$_POST['id']);\n" .
							"\t\t\t\$Fields->execute();\n" .
							"\t\t\t\$field = \$Fields->get_result()->fetch_assoc();\n" .
							"\n" .
							"\n" .
# left off - go through the employees table to see if the below code works; then do so for the notes and adapt accordingly
# wb_Employees_General			<-- this would be stored as the 'record retrieval' table via the passed parameters
# wb_Employees_General_Access
# wb_Employees_General_Donation
# wb_Employees_Timesheets
							"\t\t\t\$XML .=	\"<s>\\n\" .\n" .
							"\t\t\t\t\"   <xml>\\n\";\n" .
							"\t\t\tforeach (\$s_Tabs = \$sTab) {\n" .
							"\t\t\t\tswitch(\$sTab) {\n" .
							"\t\t\t\t\tcase '?':\n" .
							"\t\t\t\t\t\tcontinue;					# we don't process the 'Help' tab here\n" .
							"\t\t\t\t\t\tbreak;\n" .
							"\n" .
							"\t\t\t\t\tcase 'LIST':\n" .
							"\t\t\t\t\t\tbreak;\n" .
							"\n" .
							"\t\t\t\t\tcase 'notes':\n" .
							"\t\t\t\t\tcase 'Notes':\n" .
							"\t\t\t\t\tcase 'NOTES':\n" .
							"\t\t\t\t\t\t# 1. Obtain all the modules tables\n" .
							"\t\t\t\t\t\t\$__sInfo['error'] = \"Failed to find the modules database tables in the database.\";\n" .
							"\t\t\t\t\t\t\$__sInfo['command'] = \"SELECT\n" .
							"\t\t\t\t\t\t\t\ttblNotes.id,tblEmployees.name,tblNotes.note,tblNotes.created\n" .
							"\t\t\t\t\t\t\tFROM\n" .
							"\t\t\t\t\t\t\t\t\".DB_PRFX.\"Application_Notes tblNotes\n" .
							"\t\t\t\t\t\t\tLEFT JOIN\n" .
							"\t\t\t\t\t\t\t\t\".DB_PRFX.\"Employees_General tblEmployees ON tblNotes.creatorID=tblEmployees.id\n" .
							"\t\t\t\t\t\t\tWHERE\n" .
							"\t\t\t\t\t\t\t\ttblNotes.type=\".\$module['id'].\" AND (tblNotes.access='everyone' || tblNotes.sAccess=tblEmployees.id)\";\n" .
							"\t\t\t\t\t\t\$__sInfo['values'] = 'None';\n" .
							"\t\t\t\t\t\t\$Notes = \$_LinkDB->query(\$__sInfo['command']);\n" .
							"\t\t\t\t\t\t\$Notes = \$Notes->get_result();\n" .
							"\n" .
							"\t\t\t\t\t\t\$XML .=	\"	<tab name='\".\$sTab.\"'>\\n\";\n" .
							"\t\t\t\t\t\t\$XML .=	\"		<field name='\".\$sTab.\"'>\\n\";\n" .
# LEFT OFF - add in all the <item>'s
#	actually move this into _Projects.php as universal Load,Save,Delete,Disable - since that's what these are actually doing.  There's no need to code them in here for each module when the code will be the exact same!
							"\t\t\t\t\t\t\$XML .=	\"		</field>\\n\";\n" .
							"\t\t\t\t\t\t\$XML .=	\"	</tab>\\n\";\n" .
							"\t\t\t\t\t\tbreak;\n" .
							"\n" .
							"\t\t\t\t\tcase 'specs':\n" .
							"\t\t\t\t\tcase 'Specs':\n" .
							"\t\t\t\t\tcase 'SPECS':\n" .
							"\t\t\t\t\t\t\$XML .=	\"	<tab name='\".\$sTab.\"'>\\n\";\n" .
							"\t\t\t\t\t\t\$XML .=	\"	</tab>\\n\";\n" .
							"\t\t\t\t\t\tbreak;\n" .
							"\n" .
							"\t\t\t\t\tdefault:\n" .

							"\t\t\twhile (\$table = \$Tables->fetch_assoc()) {\n" .
							"\t\t\t\t\$XML .=	\"	<tab name='\".\$_POST['sTab'].\"'>\\n\";\n" .
							"\t\t\t\tforeach (\$field as \$key => \$value) {\n" .
							"\t\t\t\t\tif (\$text == '')\n" .
							"\t\t\t\t\t\t{ \$XML .= \"		<field sName=\\\"\".\$key.\"\\\" sValue=\\\"\".\$value.\"\\\" />\\n\"; }\n" .
							"\t\t\t\t\telse\n" .
# LEFT OFF - change this to be in <item></item>
							"\t\t\t\t\t\t{ \$XML .= \"		<field sName=\\\"\".\$key.\"\\\">\".safeXML(\$value).\"</field>\"; }\n" .
							"\t\t\t\t}\n" .
							"\t\t\t\t\$XML .=	\"	</tab>\\n\";\n" .
# LEFT OFF - check if there are Associated, Contacts, Data, FreightAccounts, Specs records (indicating there is one of those tabs/groups in the module)
							"\t\t\t}\n" .
							"\n" .
# REMOVED 2025/09/23 - the module would have to be installed for the Load() submission to work
#							"\t\t\tif (\$Tables->num_rows === false || \$Tables->num_rows === 0) {		# if no records are found, then...\n" .
#							"\t\t\t\techo \"<f><msg>The requested module does not appear to have any records in the database.</msg></f>\";\n" .
#							"\t\t\t\texit();\n" .
#							"\t\t\t}\n" .
#							"\n" .

						$PHP .= "\t\t\twhile (\$table = \$Tables->fetch_assoc()) {\n" .
# left off - we need to pass the sTab name into the Load function so we can know which table the ID value needs to pull up the record of
							"\t\t\t\tif(\$sTable == \$table['sName']) { continue; }				# if we've iterated to the primary table to load the record from, then skip processing it" .
							"\n" .
							"\t\t\t\t# 2. Obtain the associated tab data for the requested record\n" .
							"\t\t\t\t\$__sInfo['error'] = \"Failed to find the grouped fields associated with the module tab in the database.\";\n" .
							"\t\t\t\t\$__sInfo['command'] = \"SELECT * FROM '\".\$table['sName'].\"' WHERE id=?\";\n" .
							"\t\t\t\t\$__sInfo['values'] = '[i] '.\$_POST['id'];\n" .
							"\t\t\t\t\$Fields = \$_LinkDB->prepare(\$__sInfo['command']);\n" .
							"\t\t\t\t\$Fields->bind_param('i', \$_POST['id']);\n" .
							"\t\t\t\t\$Fields->execute();\n" .
							"\t\t\t\t\$Fields = \$Fields->get_result();\n" .

							"\t\t\t}\n" .

							"\t\t\t# 1. Obtain the associated group items\n" .
							"\t\t\t\$__sInfo['error'] = \"Failed to find the grouped fields associated with the module tab in the database.\";\n" .
							"\t\t\t\$__sInfo['command'] = \"SELECT * FROM \".DB_PRFX.\"".$sModule."_\".\$_POST['sTab'].\" WHERE id=?\";\n" .
							"\t\t\t\$__sInfo['values'] = '[i] '.\$_POST['id'];\n" .
							"\t\t\t\$Fields = \$_LinkDB->prepare(\$__sInfo['command']);\n" .
							"\t\t\t\$Fields->bind_param('i', \$_POST['id']);\n" .
							"\t\t\t\$Fields->execute();\n" .
							"\t\t\t\$Fields = \$Fields->get_result();\n" .
							"\t\t}\n" .
							"\n\n" .
							"\t\t# now write the XML to the clients browser\n" .
							"\t\techo \"<s>\\n\";\n" .
							"\t\techo \"   <xml>\\n\";\n" .
							"\t\techo \"	<group>\\n\";\n" .
							"\t\twhile (\$field = \$Fields->fetch_assoc())\n" .
							"\t\t\t{ echo \"	   <group id=\\\"\".\$group['id'].\"\\\" sName=\\\"\".\$group['sName'].\"\\\" />\\n\"; }\n" .
							"\t\techo \"	</group>\\n\";" .
							"\t\techo \"   </xml>\\n\";\n" .
							"\t\techo \"</s>\";\n" .
							"\t\texit();\n";

# DEV NOTE: this needs to be returned from php like:
#	<tab name='General'>
#		<field sName='sName' sValue='dave' />						<-- this way we know to document.getElementById('').value = ?
#		<field sName='sAddressLine1' sValue='1234 road name' />				<-- this way we know to document.getElementById('').value = ?
#		<field sName='sGender' sValue='male' />						<-- this way we know to Listbox('SelectOption')
#		<field sName='nSickLeave' sValue='48 hours' />					<-- this way we know to document.getElementById('').innerHTML = ?
#		<field sName='sContacts'>							<-- this way we know to cycle calling Listbox('AddOption')
#			<item sText='Joan Jet' sValue='123-456-7890' sOptgroup='' sClasses='' sTag='' />
#			<item sText='Paul Simon' sValue='234-567-8901' sOptgroup='' sClasses='' sTag='selected' />	<-- the 'sTag' indicates that this <option> needs to be selected
#			...
#		<field>
#		<field sName='oHistory' sSeparate='sColumn5' sDescription='sColumn2'>			<-- this way we know all the columns to add to the table
#												    NOTES:
#													- the 'sSeparate' tag means that column5 needs to be on its own line (see the assetmanagement history loading as an example for this)
#													- the 'sDescription' tag means that one of the inner columns (instead of the last column) needs to pull it's text from the item.firstChild.data (e.g. the description for an invoice item); if this is blank, but sSeparate isn't, then the last column can use .firstChild.data
#			<item sColumn1='1234' sClasses1='col1 center' sColumn2='check' sClasses2='col2 left' sColumn3='2025/04/05' sClasses3='col3 right' sColumn4='$400.00' sClasses4='col4' sClasses5='col5 justify'>
#				this is the description of the item; NOTE: that this is sColumn5 (but can also be the column specified by 'sDescription' as to which column this information needs to be placed in)
#			</item>
#			...
#		<field>
#	</tab>
#	<tab name='Notes'>
#		...
#	</tab>
#	...
# -OR-
#	<group>
#		<field sName='oContacts'>							<-- this must be present so the javascript works correctly between the two types
#			<item sText='Bob Lennon' sValue='1234' />
#			<item sText='Charles Smith' sValue='2345' />
#		</field>
#	</group>
# -OR-
#	<group>											<-- this is the name of the table (e.g. oList_WorkOrders)
#		<field sName='oList' sSeparate='sColumn5' sDescription='sColumn2'>		<-- this way we know all the columns to add to the table
#												    NOTES:
#													- the 'sSeparate' tag means that column5 needs to be on its own line (see the assetmanagement history loading as an example for this)
#													- the 'sDescription' tag means that one of the inner columns (instead of the last column) needs to pull it's text from the item.firstChild.data (e.g. the description for an invoice item); if this is blank, but sSeparate isn't, then the last column can use .firstChild.data
#			<item sColumn1='1234' sClasses1='col1 center' sColumn2='check' sClasses2='col2 left' sColumn3='2025/04/05' sClasses3='col3 right' sColumn4='$400.00' sClasses4='col4' sClasses5='col5 justify'>
#				this is the description of the item; NOTE: that this is sColumn5 (but can also be the column specified by 'sDescription' as to which column this information needs to be placed in)
#			</item>
#			...
#		<field>
#	</group>


						break;
					case 'Save':
# when saving, if the TAB and GROUP are the same, then do MODULE_TAB; otherwise use MODULE_TAB_GROUP
						break;
					case 'Delete':
					case 'Disable':
						$PHP .= "	# Disable the Selected Item\n" .
							"	} else if (\$_POST['A'] == '".strtolower($operation['sCode'])."') {\n" .
							"		# validate all submitted data\n" .
							"		if (! validate(\$_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }\n" .
							"		if (! validate(\$_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }\n" .
							"		if (! validate(\$_POST['id'],20,'0-9')) { exit(); }\n" .
							"\n" .
							"		# load the users account info in the global variable\n" .
							"		if (! loadUser(\$_nTimeout,\$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.\$_POST['sUsername'],'sid','s|'.\$_POST['sSessionID'])) { exit(); }\n" .
							"\n" .
							"		# check that the submitting account has permission to access the module\n" .
							"		if (! checkPermission('write')) { exit(); }\n" .
							"\n\n" .
							"		# if we've made it here, the user is authorized to interact\n" .
							"\n\n" .
							"		\$__sInfo['error'] = \"Failed to ".strtolower($operation['sCode'])." the selected item in the database.\";\n";
						if ($operation['sCode'] == 'Delete')
							{ $PHP .= "		\$__sInfo['command'] = \"DELETE FROM \".DB_PRFX.\"".$sModule."_".$sTab." WHERE id=?\";\n"; }
						else if ($operation['sCode'] == 'Disable')
							{ $PHP .= "		\$__sInfo['command'] = \"UPDATE \".DB_PRFX.\"".$sModule."_".$sTab." SET bDisabled=1 WHERE id=?\";\n"; }
						$PHP .= "		\$__sInfo['values'] = '[i] '.\$_POST['id'];\n" .
							"		\$stmt = \$_LinkDB->prepare(\$__sInfo['command']);\n" .
							"		\$stmt->bind_param('i', \$_POST['id']);\n" .
							"		\$stmt->execute();\n" .
							"\n" .
							"		echo \"<s><msg>The selected item has been ".strtolower($operation['sCode'])."d successfully!</msg></s>\";\n" .
							"		exit();\n" .
							"\n\n\n\n";
						break;
					default:
						$PHP .= "\t\t\t".$operation['sCode']."\n";
				}
}
$PHP .= "\t\t\t".$operation['sCode']."\n";
			}
		}
	}

	return $PHP;
}










# -- ModuleMaker API --

switch($_POST['T']) {						# Process the submitted (T)arget


    # --- STARTUP ACTIONS ---

    case 'Module':
	# sends the modules html
	if ($_POST['A'] == 'Load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it down here then the module can be accessed by this account
		if (! file_exists("../home/".$_POST['sUsername']."/look/".substr(SCRIPT,0,-4).".html")) {
			echo "<div class='fail'>The screen contents you are requesting do NOT exist, please contact your network administrator or IT technician for assistence.</div>";
		} else {
			$page = fopen("../home/".$_POST['sUsername']."/look/".substr(SCRIPT,0,-4).".html", "r");
			while ($LINE = fgets($page)) {
				# snippets for dynamic content using shell-style-variables in the .html file
				if (strpos($LINE, '${UN}') !== false) { $LINE = str_replace('${UN}', $_POST['sUsername'], $LINE); }
				echo "$LINE";
			}
		}
		exit();




	# Initialize the UI
	} else if ($_POST['A'] == 'Initialize') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }

		# obtain the employee information of the person WHO SAVED THE RECORD
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# --- RETRIEVE INFO FOR: INITIALIZING VALUES -AND- ACCOUNT INFO ---

		# there is nothing to do here currently

		# now write the XML to the clients browser
		echo "<s>\n";
		#echo "   <xml>\n";
		#echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;










    # --- CODE TAB ---


    case 'modules':
	# Load the Saved Modules
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }

		# obtain the employee information of the person WHO SAVED THE RECORD
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Store the installed modules
		$__sInfo['error'] = "Failed to obtain the 'Installed Modules' in the database when initializing the module.";
		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Modules WHERE bDisabled='0'";
		$__sInfo['values'] = 'None';
		$Modules = $_LinkDB->query($__sInfo['command']);


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<modules>\n";
		while ($module = $Modules->fetch_assoc())
			{ echo "	   <module id=\"".$module['id']."\" sName=\"".$module['sName']."\" />\n"; }
# LEFT OFF - implement:  icon=\"".safeXML($module['icon'])."\"
		echo "	</modules>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'module':
	# Publish the Selected Module
	if ($_POST['A'] == 'publish') {
#file_put_contents('debug.txt', "01\n", FILE_APPEND);
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }
		if (! validate($_POST['idThemes'],20,'0-9')) { exit(); }
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "03\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the module name
		$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Modules WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$Modules = $_LinkDB->prepare($__sInfo['command']);
		$Modules->bind_param('i', $_POST['id']);
		$Modules->execute();
		$module = $Modules->get_result()->fetch_assoc();
#file_put_contents('debug.txt', "04\n", FILE_APPEND);

		# 2. Obtain all the module tabs
# VER2 - we need to implement an 'nIndex' column for tabs in the database
		$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Tabs WHERE fkModules=".$module['id']." AND bDisabled=0";
		$__sInfo['values'] = 'None';
		$Tabs = $_LinkDB->query($__sInfo['command']);
#file_put_contents('debug.txt', "05\n", FILE_APPEND);

		# 3. Define necessary variable values
		$sModule = str_replace(' ', '', $module['sName']);		# the module name in CamelCase
		$sFileCSS = '../temp/Publish/'.$sModule.'/looks/default/'.$sModule.'.css';
		$sFileHTML = '../temp/Publish/'.$sModule.'/looks/default/'.$sModule.'.html';
		$sFileJS = '../temp/Publish/'.$sModule.'/code/'.$sModule.'.js';
		$sFilePHP = '../temp/Publish/'.$sModule.'/code/'.$sModule.'.php';

		$sType = 'module';						# to determine if we're dealing with a module or library
		if (substr($sModule,0,1) == '_') { $sType = 'library'; }	# if the name is preceeded by an underscore, then we're dealing with a library!
#file_put_contents('debug.txt', "08\n", FILE_APPEND);

		# 4. Erase any prior attempt at publishing
		if (file_exists('../temp/Publish/'.$sModule)) {
#file_put_contents('debug.txt', "08b\n", FILE_APPEND);
			$gbl_errs['error'] = "The \"../temp/Publish/".$sModule."\" directory can not be removed prior to publishing.";
			$gbl_info['command'] = "delTree(\"../temp/Publish/".$sModule."\")";
			$gbl_info['values'] = '';
			delTree('../temp/Publish/'.$sModule);
		}

		# 5. Create the module directory structure
		if (! file_exists('../temp/Publish/'.$sModule)) {
			$__sInfo['error'] = "The modules' temp publishing directory can not be created.";
			$__sInfo['command'] = "mkdir('../temp/Publish/".$sModule."', 0775, true)";
			$__sInfo['values'] = '';
			@mkdir('../temp/Publish/'.$sModule, 0775, true);
		}
		if (! file_exists('../temp/Publish/'.$sModule.'/code')) {
			$__sInfo['error'] = "The modules' 'code' directory can not be created.";
			$__sInfo['command'] = "mkdir('../temp/Publish/".$sModule."/code', 0775, true)";
			$__sInfo['values'] = '';
			@mkdir('../temp/Publish/'.$sModule.'/code', 0775, true);
		}
		if ($sType == 'module') {						# if we're dealing with a module and not a library, then...
			if (! file_exists('../temp/Publish/'.$sModule.'/looks/default')) {
				$__sInfo['error'] = "The modules' 'looks/default' directory can not be created.";
				$__sInfo['command'] = "mkdir('../temp/Publish/".$sModule."/looks/default', 0775, true)";
				$__sInfo['values'] = '';
				@mkdir('../temp/Publish/'.$sModule.'/looks/default', 0775, true);
			}
			if (! file_exists('../temp/Publish/'.$sModule.'/imgs/default')) {
				$__sInfo['error'] = "The modules' 'imgs/default' directory can not be created.";
				$__sInfo['command'] = "mkdir('../temp/Publish/".$sModule."/imgs/default', 0775, true)";
				$__sInfo['values'] = '';
				@mkdir('../temp/Publish/'.$sModule.'/imgs/default', 0775, true);
			}
		}
#file_put_contents('debug.txt', "09\n", FILE_APPEND);

		if ($sType == 'module') {						# if we're dealing with a module and not a library, then...
			# create the css files
			file_put_contents($sFileCSS, ProcessCSS($sModule,$_POST['idThemes'],0,'module'), FILE_APPEND);
			$sFileCSS = '../temp/Publish/'.$sModule.'/looks/default/_Project.css';
			file_put_contents($sFileCSS, ProcessCSS($sModule,$_POST['idThemes'],0,'project'), FILE_APPEND);

			# create the code for the tab buttons
			file_put_contents($sFileHTML, "\t<h1 id='h1Title_".$sModule."'>".$module['sName']."</h1>\n\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t<ul id='ulButtons_".$sModule."' class='Buttons'>\n", FILE_APPEND);
			file_put_contents($sFileHTML, ProcessHTML($sModule,'',$_POST['idTabs'],0,'buttons'), FILE_APPEND);
			file_put_contents($sFileHTML, "\t</ul>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\n\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t<ul id='ulTabs_".$sModule."' class='Tabs'>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t\t<li class='liTab' rel='oTabs0_".$sModule."' onClick=\"Module('navigate',null,this,'oTabs0_".$sModule."','https://wiki.cliquesoft.org/index.php?title=webBooks-".$sModule."','ulButtons_".$sModule."');\">?\n", FILE_APPEND);
			$nIndex = 1;							# NOTE: we started at 1 since the Help tab was manually created above
			$bSelect = true;
			while ($tab = $Tabs->fetch_assoc()) {
# VER2 - incorporate the different langauges in here
# left off - use &#9776; (alt &equiv;) for List tab
# DEV NOTE: all uppercase 'LIST' converts the name into the hamburger button
				if ($tab['sName'] == 'LIST') {
					file_put_contents($sFileHTML, "\t\t<li class='liTab' rel='oTabs".$nIndex."_".$sModule."' onClick=\"Module('navigate',null,this,'oTabs".$nIndex."_".$sModule."','');\">&#9776;\n", FILE_APPEND);
					continue;
				}

				file_put_contents($sFileHTML, "\t\t<li class='liTab".($bSelect ? ' liSel' : '')."' rel='oTabs".$nIndex."_".$sModule."' onClick=\"Module('navigate',null,this,'oTabs".$nIndex."_".$sModule."','FIX ME',&quot;alert('fix me');&quot;);\">".$tab['sName']."\n", FILE_APPEND);
				$bSelect = false;				# since we only need this to be selected for the first tab after Help and List...
				$nIndex++;
			}
			file_put_contents($sFileHTML, "\t</ul>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\n\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t<div id='oTabs".$nIndex."_".$sModule."' class='Tab'>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t\t<iframe id='ifUriSocial_ApplicationSettings' src='about:blank' onLoad=\"document.body.style.cursor='default';\"></iframe>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\t</div>\n", FILE_APPEND);
			file_put_contents($sFileHTML, "\n\n", FILE_APPEND);

			$nIndex = 1;							# NOTE: we started at 1 since the Help tab was manually created above
			$Tabs->data_seek(0);						# reset the record pointer back to the first record in the results list to re-process below
			while ($tab = $Tabs->fetch_assoc()) {
				file_put_contents($sFileHTML, ProcessHTML($sModule,$tab['sName'],$_POST['idTabs'],$nIndex,'tab'), FILE_APPEND);
				$nIndex++;
			}
		}

		# create the Javascript for the module/library
		file_put_contents($sFileJS, ProcessJS($sModule,$module['id'],$sType), FILE_APPEND);

		# create the PHP for the module/library
		file_put_contents($sFilePHP, ProcessPHP($sModule,$module['id'],$sType), FILE_APPEND);

		echo "<s><msg>The module/library has been published successfully!</msg></s>";
		exit();




	# Save the New Module
	} else if ($_POST['A'] == 'save') {
#file_put_contents('debug.txt', "SM 1\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['sName'],24,'a-zA-Z0-9_ ')) { exit(); }
		# NOTE: the below determines whether this is a creation or update
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		if ($_POST['id'] == '+') {
			$__sInfo['error'] = "Failed to create a new module in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Modules (sName) VALUES (?)";
			$__sInfo['values'] = '[s] '.$_POST['sName'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('s', $_POST['sName']);
			$stmt->execute();

			echo "<s><msg>The module has been created successfully!</msg><data id='".$stmt->insert_id."'></data></s>";
		} else {
			$__sInfo['error'] = "Failed to update an existing module in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Modules SET sName=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sName'].', [i] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('si', $_POST['sName'], $_POST['id']);
			$stmt->execute();

			echo "<s><msg>The module has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Module
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing module in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Modules SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The module has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'tabs':
	# Load the Saved Tabs
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkModules'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated tabs
		$__sInfo['error'] = "Failed to find the tabs associated with the selected module in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Tabs WHERE bDisabled=0 AND fkModules=?";
		$__sInfo['values'] = '[i] '.$_POST['fkModules'];
		$Tabs = $_LinkDB->prepare($__sInfo['command']);
		$Tabs->bind_param('i', $_POST['fkModules']);
		$Tabs->execute();
		$Tabs = $Tabs->get_result();


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<tabs>\n";
		while ($tab = $Tabs->fetch_assoc())
			{ echo "	   <tab id=\"".$tab['id']."\" sName=\"".$tab['sName']."\" />\n"; }
		echo "	</tabs>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'tab':
	# Save the New Tab
	if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkModules'],20,'0-9')) { exit(); }
		if (! validate($_POST['sName'],24,'a-zA-Z')) { exit(); }
		# NOTE: the below determines whether this is a creation or update
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		if ($_POST['id'] == '+') {
			$__sInfo['error'] = "Failed to create a new tab in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Tabs (fkModules,sName) VALUES (?,?)";
			$__sInfo['values'] = '[i] '.$_POST['fkModules'].', [s] '.$_POST['sName'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('is', $_POST['fkModules'], $_POST['sName']);
			$stmt->execute();

			echo "<s><msg>The tab has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {
			$__sInfo['error'] = "Failed to update an existing tab in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Tabs SET sName=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sName'].', [i] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('si', $_POST['sName'], $_POST['id']);
			$stmt->execute();

			echo "<s><msg>The tab has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Tab
	} else if ($_POST['A'] == 'disable') {
#file_put_contents('debug.txt', "DT\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disabled an existing tab in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Tabs SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The tab has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'groups':
	# Load the Saved Groups
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "LG\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkTabs'],20,'0-9')) { exit(); }
#file_put_contents('debug.txt', "01\n", FILE_APPEND);

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "03\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated groups
		$__sInfo['error'] = "Failed to find the groups associated with the selected tab in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Groups WHERE bDisabled=0 AND fkTabs=?";
		$__sInfo['values'] = '[i] '.$_POST['fkTabs'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$Groups = $_LinkDB->prepare($__sInfo['command']);
		$Groups->bind_param('i', $_POST['fkTabs']);
		$Groups->execute();
		$Groups = $Groups->get_result();
#file_put_contents('debug.txt', "done\n", FILE_APPEND);


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<groups>\n";
		while ($group = $Groups->fetch_assoc())
			{
#file_put_contents('debug.txt', "<group id=\"".$group['id']."\" sName=\"".$group['sName']."\" />\n", FILE_APPEND);
 echo "	   <group id=\"".$group['id']."\" sName=\"".$group['sName']."\" />\n"; }
		echo "	</groups>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'group':
	# Save the New Group
	if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkTabs'],20,'0-9')) { exit(); }
		if (! validate($_POST['sName'],24,'a-zA-Z')) { exit(); }
		# NOTE: the below determines whether this is a creation or update
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		if ($_POST['id'] == '+') {
			$__sInfo['error'] = "Failed to create a new group in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Groups (fkTabs,sName) VALUES (?,?)";
			$__sInfo['values'] = '[i] '.$_POST['fkTabs'].', [s] '.$_POST['sName'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('is', $_POST['fkTabs'], $_POST['sName']);
			$stmt->execute();

			echo "<s><msg>The group has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {
			$__sInfo['error'] = "Failed to update an existing group in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Groups SET sName=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sName'].', [s] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('si', $_POST['sName'], $_POST['id']);
			$stmt->execute();

			echo "<s><msg>The group has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Group
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disabled an existing group in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Groups SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The group has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'objects':
	# Load the Saved Objects
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkGroups'],20,'0-9')) { exit(); }
		if (! validate($_POST['bChildren'],1,'{0|1}')) { exit(); }
		if (! validate($_POST['sOrder'],6,'{id|nIndex}')) { exit(); }
		if (! validate($_POST['sInclude'],7,'{all|visible|hidden}')) { exit(); }			# which objects to return based on the 'sVisibility' value

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated objects
		if ($_POST['bChildren'] == '1') { $sFilter = ''; } else { $sFilter = ' AND nParent=0'; }	# NOTE: these two lines are an effort to prevent SQL injection
		if ($_POST['sInclude'] == 'visible') { $sFilter .= " AND sVisibility<>'n'"; }
		if ($_POST['sInclude'] == 'hidden') { $sFilter .= " AND sVisibility='n'"; }
		if ($_POST['sOrder'] == 'nIndex') { $sOrder = 'nIndex'; } else { $sOrder = 'id'; }

		$__sInfo['error'] = "Failed to find the objects associated with the selected group in the database.";
		$__sInfo['command'] = "SELECT id,nIndex,nLine,sName FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND fkGroups=?".$sFilter." ORDER BY ".$sOrder." ASC";
		$__sInfo['values'] = '[i] '.$_POST['fkGroups'];
		$Objects = $_LinkDB->prepare($__sInfo['command']);
		$Objects->bind_param('i', $_POST['fkGroups']);
		$Objects->execute();
		$Objects = $Objects->get_result();


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<objects>\n";
		while ($object = $Objects->fetch_assoc())
			{ echo "	   <object id=\"".$object['id']."\" nIndex=\"".$object['nIndex']."\" nLine=\"".$object['nLine']."\" sName=\"".$object['sName']."\" />\n"; }
		echo "	</objects>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'object':
	# Load the Selected Object
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }
		if (! validate($_POST['fkGroups'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the selected object info
		$__sInfo['error'] = "Failed to find the requested object in the database.";
		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$Objects = $_LinkDB->prepare($__sInfo['command']);
		$Objects->bind_param('i', $_POST['id']);
		$Objects->execute();
		$object = $Objects->get_result()->fetch_assoc();

		# 2. Obtain all objects info within the selected group
		$__sInfo['error'] = "Failed to find the objects associated with the selected group in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND fkGroups=? AND nParent='0'";
		$__sInfo['values'] = '[i] '.$_POST['fkGroups'];
		$Parents = $_LinkDB->prepare($__sInfo['command']);
		$Parents->bind_param('i', $_POST['fkGroups']);
		$Parents->execute();
		$Parents = $Parents->get_result();


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
// UPDATED 2025/04/30
//		echo "	   <object id=\"".$object['id']."\" sName=\"".$object['sName']."\" sVisibility=\"".$object['sVisibility']."\" nParent=\"".$object['nParent']."\" sType=\"".$object['sType']."\" sValue=\"".$object['sValue']."\" nMaxLength=\"".$object['nMaxLength']."\" sValidate=\"".safeXML($object['sValidate'])."\" sClass=\"".$object['sClass']."\" sTag=\"".$object['sTag']."\" />\n";
		echo "	   <object id=\"".$object['id']."\" sName=\"".$object['sName']."\" sVisibility=\"".$object['sVisibility']."\" bMandatory=\"".$object['bMandatory']."\" nParent=\"".$object['nParent']."\" sType=\"".$object['sType']."\" bEncrypted=\"".$object['bEncrypted']."\" sValue=\"".$object['sValue']."\" nMaxLength=\"".$object['nMaxLength']."\" sValidate=\"".safeXML($object['sValidate'])."\" sListing=\"".$object['sListing']."\" sTag=\"".$object['sTag']."\" />\n";
		echo "	   <parents>\n";
		while ($parent = $Parents->fetch_assoc())
			{ echo "		<parent id=\"".$parent['id']."\" sName=\"".$parent['sName']."\" />\n"; }
		echo "	   </parents>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Save the New Object
	} else if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkGroups'],20,'0-9')) { exit(); }
		if (! validate($_POST['sName'],32,'a-zA-Z0-9_\-')) { exit(); }
		# NOTE: the below determines whether this is a creation or update
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }
#		if (! array_key_exists('id', $_POST)) {				# if we're not creating a record, then...
#			$_POST['id'] = 0;					#   define this value since we need it
#		} else {							# otherwise we need to change more submitted values
		if ($_POST['id'] != '+') {					# if we need to update a record, then we need to validate more submitted values!
//file_put_contents('debug.txt', "top - inside\n", FILE_APPEND);
#			if (! validate($_POST['id'],20,'0-9')) { exit(); }
			# -----
			if (! validate($_POST['sVisibility_ModuleMaker'],1,'{a|n|b|f}')) { exit(); }
			if (! validate($_POST['bMandatory_ModuleMaker'],7,'{true|false}')) {exit();}
#			if (! validate($_POST['sType_ModuleMaker'],1,'{b|l|o|s}')) { exit(); }
			if (! validate($_POST['sType_ModuleMaker'],1,'{b|e|n|o|s}')) { exit(); }
			if (! validate($_POST['bEncrypted_ModuleMaker'],7,'{true|false}')) {exit();}
			if (! validate($_POST['nParent_ModuleMaker'],20,'0-9')) { exit(); }
#			if (! validate($_POST['sName_ModuleMaker'],32,'a-zA-Z0-9_\-')) { exit(); }
			if (! validate($_POST['sValue_ModuleMaker'],48,'!=<>;')) { exit(); }
			if (! validate($_POST['nMaxLength_ModuleMaker'],5,'0-9')) { exit(); }
			if (! validate($_POST['sValidate_ModuleMaker'],32,'')) { exit(); }
			if (! validate($_POST['sListing_ModuleMaker'],1,'{y|n|,|[}')) { exit(); }		# WARNING: do NOT specify '{0|1|,|[}' or validate() will see it as boolean!
// UPDATED 2025/04/30
//			if (! validate($_POST['sClass_ModuleMaker'],64,'a-zA-Z0-9 _\-')) { exit(); }
// UPDATED 2025/06/11
//			if (! validate($_POST['sTag_ModuleMaker'],64,'a-zA-Z0-9_\-')) { exit(); }
			if (! validate($_POST['sTag_ModuleMaker'],64,"a-zA-Z \(\)\'\.,_\-")) { exit(); }

		}

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }
//file_put_contents('debug.txt', "01\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the proper 'nParent' value of the saved object (whether as a single/parent or child object)
		$nParent = 0;
		if ($_POST['id'] != '+') { $nParent = $_POST['nParent_ModuleMaker']; }

	# MOVED 2025/09/29 - this was all moved into the 'New...' block below since it now only needs to run there as nIndex is assigned no matter what in the update section
	#	# 2. Obtain a default (creating) or saved (updating) 'nIndex' value REGARDLESS!
	#	#    NOTE: we only need the last record (hence descending ordering and limit 1) and the value of the nIndex
	#	$nIndex = 0;
	#	$__sInfo['error'] = "Failed to find the objects associated with the selected group in the database.";
	#	$__sInfo['command'] = "SELECT id,nIndex FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND fkGroups=? AND nParent=".$nParent." ORDER BY nIndex DESC LIMIT 1";
	#	$__sInfo['values'] = '[i] '.$_POST['fkGroups'];
	#	$Objects = $_LinkDB->prepare($__sInfo['command']);
	#	$Objects->bind_param('i', $_POST['fkGroups']);
	#	$Objects->execute();
	#	$Objects = $Objects->get_result();
// UPDATED 2025/06/05 - to prevent a bug (if an object got a parent value), we needed to obtain the last index value instead of records counts (which could mess up this value)
//		$nIndex = $Objects->num_rows;
	#	if ($Objects->num_rows > 0) {						# if we have at least one record, then...	NOTE: this 'if' is ONLY to adjust the nIndex value - NOTHING ELSE!!!
//file_put_contents('debug.txt', "01a\n", FILE_APPEND);
	#		$object = $Objects->fetch_assoc();				#   store the record values			      the $object array is immediately overwritten below!!!
	#		$nIndex = $object['nIndex'] + 1;				#   increase the index value by 1
	#	}
//file_put_contents('debug.txt', "02 |".$nIndex."|".$nParent."|\n", FILE_APPEND);


		if ($_POST['id'] == '+') {						# if we're creating a new object, then...	NOTE: the ONLY field being submitted here is the field name - NOTHING ELSE!!!
//file_put_contents('debug.txt', "adding!\n", FILE_APPEND);
#		if ($_POST['id'] == 0) {
			# 2. Obtain a default (creating) or saved (updating) 'nIndex' value REGARDLESS!
			#    NOTE: we only need the last record (hence descending ordering and limit 1) and the value of the nIndex
			$nIndex = 0;
			$__sInfo['error'] = "Failed to find the objects associated with the selected group in the database.";
			$__sInfo['command'] = "SELECT id,nIndex FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND fkGroups=? AND nParent=".$nParent." ORDER BY nIndex DESC LIMIT 1";
			$__sInfo['values'] = '[i] '.$_POST['fkGroups'];
			$Objects = $_LinkDB->prepare($__sInfo['command']);
			$Objects->bind_param('i', $_POST['fkGroups']);
			$Objects->execute();
			$Objects = $Objects->get_result();
// UPDATED 2025/06/05 - to prevent a bug (if an object got a parent value), we needed to obtain the last index value instead of records counts (which could mess up this value)
//		$nIndex = $Objects->num_rows;
			if ($Objects->num_rows > 0) {						# if we have at least one record, then...	NOTE: this 'if' is ONLY to adjust the nIndex value - NOTHING ELSE!!!
//file_put_contents('debug.txt', "01a\n", FILE_APPEND);
				$object = $Objects->fetch_assoc();				#   store the record values			      the $object array is immediately overwritten below!!!
				$nIndex = $object['nIndex'] + 1;				#   increase the index value by 1
			}

			$__sInfo['error'] = "Failed to create a new object in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Objects (fkGroups,nLine,nIndex,sName,sValue,nMaxLength) VALUES (?,?,?,?,'Value','6')";
			$__sInfo['values'] = '[i] '.$_POST['fkGroups'].', [i] '.$nIndex.', [i] '.$nIndex.', [s] '.$_POST['sName'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('iiis', $_POST['fkGroups'], $nLine, $nIndex, $_POST['sName']);
			$stmt->execute();

			echo "<s><msg>The object has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {								# otherwise we are updating an existing one, so...
//file_put_contents('debug.txt', "updating |".$_POST['sName']."|\n", FILE_APPEND);
// MOVED 2025/06/05 - this code has to be executed no matter what.  the condition only needs to apply to a single line of code below
//			if ($_POST['sName'] == '') {					# if the user is updating the associated values, NOT simply renaming it, then...
//file_put_contents('debug.txt', "updating - top\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to find the existing requested object in the database.";
# UPDATED 2025/09/29 - we now need to interact with the nLine value too
#				$__sInfo['command'] = "SELECT sName,nIndex,nParent FROM ".DB_PRFX."ModuleMaker_Objects WHERE id=?";
				$__sInfo['command'] = "
					SELECT
						tblObjects.sName,IF(tblObjects.nParent=0,tblObjects.nLine,tblParent.nLine) AS nLine,tblObjects.nIndex,tblObjects.nParent
					FROM
						".DB_PRFX."ModuleMaker_Objects tblObjects
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Objects tblParent ON tblParent.id=?
					WHERE
						tblObjects.id=?";
				$__sInfo['values'] = '[i] '.$_POST['nParent_ModuleMaker'].', [i] '.$_POST['id'];
				$Objects = $_LinkDB->prepare($__sInfo['command']);
				$Objects->bind_param('ii', $_POST['nParent_ModuleMaker'], $_POST['id']);
				$Objects->execute();
				$object = $Objects->get_result()->fetch_assoc();	# NOTE: this query will update the nLine value if the parent has changed, or retain the existing one otherwise

				# store these values that should be retained
				if ($object['nParent'] == $_POST['nParent_ModuleMaker']) {	# if the parent has NOT changed, then we need to retain the existing nIndex value
//file_put_contents('debug.txt', "updating - nIndex |".$nIndex."|".$object['nIndex']."|\n", FILE_APPEND);
// UPDATED 2025/09/29
// $nIndex = $object['nIndex']; }	# if the parent value hasn't changed, then we need to retain the existing index value
					$nIndex = $object['nIndex'];
				} else {							# if the parent HAS changed, then we need to get its new nIndex value
					$__sInfo['error'] = "Failed to find the count of existing child objects in the database.";
					$__sInfo['command'] = "SELECT COUNT(id) AS nCount FROM ".DB_PRFX."ModuleMaker_Objects WHERE nParent=?";
					$__sInfo['values'] = '[i] '.$_POST['nParent_ModuleMaker'];
					$Children = $_LinkDB->prepare($__sInfo['command']);
					$Children->bind_param('i', $_POST['nParent_ModuleMaker']);
					$Children->execute();
					$children = $Children->get_result()->fetch_assoc();	# NOTE: this query will update the nLine value if the parent has changed, or retain the existing one otherwise
					$nIndex = $children['nCount'];
				}

			if ($_POST['sName'] == '') {					# if the user is updating the associated values, NOT simply renaming it, then...
				$_POST['sName'] = $object['sName'];								# retain the existing name since the 'sName' value would NOT have a value here (due to 'sObjects_ModuleMaker' having no value upon submission)
			}
//file_put_contents('debug.txt', "updating - top |".$nIndex."|".$_POST['sName']."|\n", FILE_APPEND);



			$__sInfo['error'] = "Failed to update an existing object in the database.";
// UPDATED 2025/04/30
//			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Objects SET nIndex=?,sName=?,sVisibility=?,nParent=?,sType=?,sValue=?,nMaxLength=?,sValidate=?,sClass=?,sTag=? WHERE id=?";
//			$__sInfo['values'] = '[i] '.$nIndex.', [s] '.$_POST['sName'].', [s] '.$_POST['sVisibility_ModuleMaker'].', [i] '.$_POST['nParent_ModuleMaker'].', [s] '.$_POST['sType_ModuleMaker'].', [s] '.$_POST['sValue_ModuleMaker'].', [i] '.$_POST['nMaxLength_ModuleMaker'].', [s] '.$_POST['sValidate_ModuleMaker'].', [s] '.$_POST['sClass_ModuleMaker'].', [s] '.$_POST['sTag_ModuleMaker'].', [i] '.$_POST['id'];
//			$stmt = $_LinkDB->prepare($__sInfo['command']);
//			$stmt->bind_param('issississsi', $nIndex, $_POST['sName'], $_POST['sVisibility_ModuleMaker'], $_POST['nParent_ModuleMaker'], $_POST['sType_ModuleMaker'], $_POST['sValue_ModuleMaker'], $_POST['nMaxLength_ModuleMaker'], $_POST['sValidate_ModuleMaker'], $_POST['sClass_ModuleMaker'], $_POST['sTag_ModuleMaker'], $_POST['id']);
// UPDATED 2025/09/29
//			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Objects SET nIndex=?,sName=?,sVisibility=?,bMandatory=?,nParent=?,sType=?,bEncrypted=?,sValue=?,nMaxLength=?,sValidate=?,sListing=?,sTag=? WHERE id=?";
//			$__sInfo['values'] = '[i] '.$nIndex.', [s] '.$_POST['sName'].', [s] '.$_POST['sVisibility_ModuleMaker'].', [i] '.$_POST['bMandatory_ModuleMaker'].', [i] '.$_POST['nParent_ModuleMaker'].', [s] '.$_POST['sType_ModuleMaker'].', [i] '.$_POST['bEncrypted_ModuleMaker'].', [s] '.$_POST['sValue_ModuleMaker'].', [i] '.$_POST['nMaxLength_ModuleMaker'].', [s] '.$_POST['sValidate_ModuleMaker'].', [s] '.$_POST['sListing_ModuleMaker'].', [s] '.$_POST['sTag_ModuleMaker'].', [i] '.$_POST['id'];
//			$stmt = $_LinkDB->prepare($__sInfo['command']);
//			$stmt->bind_param('issiisisisssi', $nIndex, $_POST['sName'], $_POST['sVisibility_ModuleMaker'], $_POST['bMandatory_ModuleMaker'],$_POST['nParent_ModuleMaker'], $_POST['sType_ModuleMaker'], $_POST['bEncrypted_ModuleMaker'], $_POST['sValue_ModuleMaker'], $_POST['nMaxLength_ModuleMaker'], $_POST['sValidate_ModuleMaker'], $_POST['sListing_ModuleMaker'], $_POST['sTag_ModuleMaker'], $_POST['id']);
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Objects SET nLine=?,nIndex=?,sName=?,sVisibility=?,bMandatory=?,nParent=?,sType=?,bEncrypted=?,sValue=?,nMaxLength=?,sValidate=?,sListing=?,sTag=? WHERE id=?";
			$__sInfo['values'] = '[i] '.$object['nLine'].', [i] '.$nIndex.', [s] '.$_POST['sName'].', [s] '.$_POST['sVisibility_ModuleMaker'].', [i] '.$_POST['bMandatory_ModuleMaker'].', [i] '.$_POST['nParent_ModuleMaker'].', [s] '.$_POST['sType_ModuleMaker'].', [i] '.$_POST['bEncrypted_ModuleMaker'].', [s] '.$_POST['sValue_ModuleMaker'].', [i] '.$_POST['nMaxLength_ModuleMaker'].', [s] '.$_POST['sValidate_ModuleMaker'].', [s] '.$_POST['sListing_ModuleMaker'].', [s] '.$_POST['sTag_ModuleMaker'].', [i] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('iissiisisisssi', $object['nLine'], $nIndex, $_POST['sName'], $_POST['sVisibility_ModuleMaker'], $_POST['bMandatory_ModuleMaker'],$_POST['nParent_ModuleMaker'], $_POST['sType_ModuleMaker'], $_POST['bEncrypted_ModuleMaker'], $_POST['sValue_ModuleMaker'], $_POST['nMaxLength_ModuleMaker'], $_POST['sValidate_ModuleMaker'], $_POST['sListing_ModuleMaker'], $_POST['sTag_ModuleMaker'], $_POST['id']);
			$stmt->execute();
//file_put_contents('debug.txt', "updating |".$__sInfo['values']."|\n", FILE_APPEND);

			echo "<s><msg>The object has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Object
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing object in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Objects SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The object has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'languages':
	# Load the Saved Languages
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkObjects'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated tabs
		$__sInfo['error'] = "Failed to find the languages associated with the selected object in the database.";
		$__sInfo['command'] = "SELECT id,sLanguage FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=?";
		$__sInfo['values'] = '[i] '.$_POST['fkObjects'];
		$Languages = $_LinkDB->prepare($__sInfo['command']);
		$Languages->bind_param('i', $_POST['fkObjects']);
		$Languages->execute();
		$Languages = $Languages->get_result();


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<languages>\n";
		while ($language = $Languages->fetch_assoc())
			{ echo "	   <language id=\"".$language['id']."\" sLanguage=\"".$language['sLanguage']."\" />\n"; }
		echo "	</languages>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'language':
	# Load the Selected Language
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['fkObjects'],20,'0-9')) { exit(); }
		if (! validate($_POST['sLanguage'],2,'a-z')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the selected object info
		$__sInfo['error'] = "Failed to find the language associated with the selected object in the database.";
		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=? AND sLanguage=?";
		$__sInfo['values'] = '[i] '.$_POST['fkObjects'].', [s] '.$_POST['sLanguage'];
		$Language = $_LinkDB->prepare($__sInfo['command']);
		$Language->bind_param('is', $_POST['fkObjects'], $_POST['sLanguage']);
		$Language->execute();
		$Language = $Language->get_result();


		# if no language was found, then none was entered, so just return empty failure
		if ($Language->num_rows === 0) {
			echo "<f><msg>No data was found for that language.</msg></f>\n";
			exit();
		}

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		$language = $Language->fetch_assoc();
		echo "	   <language id=\"".$language['id']."\" fkObjects=\"".$language['fkObjects']."\" sLanguage=\"".$language['sLanguage']."\" sPlaceholder=\"".$language['sPlaceholder']."\" sLabel=\"".$language['sLabel']."\" sTooltip=\"".$language['sTooltip']."\" sDescription=\"".$language['sDescription']."\" />\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Save the New Language
	} else if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idObjects_ModuleMaker'],20,'0-9')) { exit(); }
		if (! validate($_POST['sLanguage_ModuleMaker'],2,'a-z')) { exit(); }
		if (! validate($_POST['sPlaceholder_ModuleMaker'],32,'!=<>;')) { exit(); }
		if (! validate($_POST['sLabel_ModuleMaker'],24,'!=<>;')) { exit(); }
		if (! validate($_POST['sTooltip_ModuleMaker'],128,'!=<>;')) { exit(); }
		if (! validate($_POST['sDescription_ModuleMaker'],24,'!=<>;')) { exit(); }
		# NOTE: the below determines whether this is a creation or update
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

#		if ($_POST['id'] == 0) {
		if ($_POST['id'] == '+') {
			$__sInfo['error'] = "Failed to create a new language in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Languages (fkObjects,sLanguage,sPlaceholder,sLabel,sTooltip,sDescription) VALUES (?,?,?,?,?,?)";
			$__sInfo['values'] = '[i] '.$_POST['idObjects_ModuleMaker'].', [s] '.$_POST['sLanguage_ModuleMaker'].', [s] '.$_POST['sPlaceholder_ModuleMaker'].', [s] '.$_POST['sLabel_ModuleMaker'].', [s] '.$_POST['sTooltip_ModuleMaker'].', [s] '.$_POST['sDescription_ModuleMaker'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('isssss', $_POST['idObjects_ModuleMaker'], $_POST['sLanguage_ModuleMaker'], $_POST['sPlaceholder_ModuleMaker'], $_POST['sLabel_ModuleMaker'], $_POST['sTooltip_ModuleMaker'], $_POST['sDescription_ModuleMaker']);
			$stmt->execute();

			echo "<s><msg>The language has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {
			$__sInfo['error'] = "Failed to update an existing language in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Languages SET sLanguage=?,sPlaceholder=?,sLabel=?,sTooltip=?,sDescription=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sLanguage_ModuleMaker'].', [i] '.$_POST['sPlaceholder_ModuleMaker'].', [s] '.$_POST['sLabel_ModuleMaker'].', [s] '.$_POST['sTooltip_ModuleMaker'].', [s] '.$_POST['sDescription_ModuleMaker'].', [i] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('sssssi', $_POST['sLanguage_ModuleMaker'], $_POST['sPlaceholder_ModuleMaker'], $_POST['sLabel_ModuleMaker'], $_POST['sTooltip_ModuleMaker'], $_POST['sDescription_ModuleMaker'], $_POST['id']);
			$stmt->execute();

			echo "<s><msg>The language has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Object
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing language in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Languages SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The language has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'actions':
	# Load the Saved Actions
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "LAs\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['sTable'],7,'{Modules|Objects}')) { exit(); }		# WARNING: this MUST come above the next line!!!
		if (! validate($_POST['fk'.$_POST['sTable']],20,'0-9')) { exit(); }
		if (array_key_exists('sScript', $_POST)) {
			if (! validate($_POST['sScript'],9,'{JS|PHP}')) { exit(); }
# UPDATED 2025/08/01
#			$sValid = ($_POST['sScript'] == 'JS') ? 'JS' : 'PHP';
#			$sInvalid = ($_POST['sScript'] == 'JS') ? 'PHP' : 'JS';
		}

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }
#file_put_contents('debug.txt', "01\n", FILE_APPEND);

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "02\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated tabs
		$__sInfo['error'] = "Failed to find the actions associated with the selected module/object in the database.";
		if (! array_key_exists('sScript', $_POST))
			{ $__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Actions WHERE bDisabled=0 AND fk".$_POST['sTable']."=?"; }
# UPDATED 2025/08/01
#		else
#			{ $__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Actions WHERE bDisabled=0 AND fk".$_POST['sTable']."=? AND fkCode_Header".$sValid."<>0 AND fkCode_Header".$sInvalid."=0"; }
		else if ($_POST['sScript'] == 'PHP')
			{ $__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Actions WHERE bDisabled=0 AND fk".$_POST['sTable']."=? AND fkCode_HeaderPHP<>0 AND fkCode_HeaderJS=0"; }
		else if ($_POST['sScript'] == 'JS')
			{ $__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Actions WHERE bDisabled=0 AND fk".$_POST['sTable']."=? AND fkCode_HeaderJS<>0"; }
		$__sInfo['values'] = '[i] '.$_POST['fk'.$_POST['sTable']];
#file_put_contents('debug.txt', "command |".$__sInfo['command']."|\nvalues |".$_POST['fk'.$_POST['sTable']]."|\n", FILE_APPEND);
		$Actions = $_LinkDB->prepare($__sInfo['command']);
		$Actions->bind_param('i', $_POST['fk'.$_POST['sTable']]);
		$Actions->execute();
		$Actions = $Actions->get_result();
#file_put_contents('debug.txt', "done\n", FILE_APPEND);


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<actions>\n";
		while ($action = $Actions->fetch_assoc())
			{
#file_put_contents('debug.txt', "<action id=\"".$action['id']."\" sName=\"".$action['sName']."\" />\n", FILE_APPEND);
 echo "	   <action id=\"".$action['id']."\" sName=\"".$action['sName']."\" />\n"; }
		echo "	</actions>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'action':
	# Load the Selected Action
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "LA\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idModules'],20,'0-9')) { exit(); }
		if (! validate($_POST['idActions'],20,'0-9')) { exit(); }
		if (! validate($_POST['sScript'],3,'{JS|PHP}')) { exit(); }
		if (! validate($_POST['sType'],6,'{Event|Header}')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the selected info
		$id = ($_POST['idActions'] > 0) ? $_POST['idActions'] : $_POST['idModules'];
		$__sInfo['error'] = "Failed to find the actions associated with the selected module/object in the database.";
		if ($_POST['idActions'] > 0) {				# if we are loading an Action event, then...
#file_put_contents('debug.txt', "top\n", FILE_APPEND);
			$__sInfo['command'] = "
				SELECT
					tblActions.id,tblActions.fkCode_HeaderJS,tblActions.fkCode_HeaderPHP,tblCode.sCode
				FROM
					".DB_PRFX."ModuleMaker_Actions tblActions
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblActions.fkCode_".$_POST['sType'].$_POST['sScript']."=tblCode.id
				WHERE
					tblActions.bDisabled=0 AND tblActions.id=?";
		} else {						# otherwise we're loading a Module/Library header
#file_put_contents('debug.txt', "btm\n", FILE_APPEND);
			$__sInfo['command'] = "
				SELECT
					tblModules.id,tblModules.fkCode_HeaderJS,tblModules.fkCode_HeaderPHP,tblCode.sCode
				FROM
					".DB_PRFX."ModuleMaker_Modules tblModules
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblModules.fkCode_Header".$_POST['sScript']."=tblCode.id
				WHERE
					tblModules.bDisabled=0 AND tblModules.id=?";
		}
# UPDATED 2025/08/09
#		$__sInfo['values'] = '[i] '.$_POST['idActions'];
		$__sInfo['values'] = '[i] '.$id;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$Action = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/08/09
#		$Action->bind_param('i', $_POST['idActions']);
		$Action->bind_param('i', $id);
		$Action->execute();
		$Action = $Action->get_result();


		# if no language was found, then none was entered, so just return empty failure
		if ($Action->num_rows === 0) {
			echo "<f><msg>No data was found for that action.</msg></f>\n";
			exit();
		}

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		$action = $Action->fetch_assoc();
//		echo "	   <action id=\"".$action['id']."\" sScript=\"".$action['sScript']."\" sAPI=\"".$action['sAPI']."\">".safeXML($action['sCode'])."</action>\n";
#file_put_contents('debug.txt', "	   <action id=\"".$action['id']."\" fkCode_HeaderJS='".$action['fkCode_HeaderJS']."' fkCode_HeaderPHP='".$action['fkCode_HeaderPHP']."'>".safeXML($action['sCode'])."</action>\n", FILE_APPEND);
		echo "	   <action id=\"".$action['id']."\" fkCode_HeaderJS='".$action['fkCode_HeaderJS']."' fkCode_HeaderPHP='".$action['fkCode_HeaderPHP']."'>".safeXML($action['sCode'])."</action>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Save the New Action
	} else if ($_POST['A'] == 'save') {
#file_put_contents('debug.txt', "SA\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idModules_ModuleMaker'],20,'0-9')) { exit(); }
// UPDATED 2025/08/09 - 0 values are for the header of the Module/Library now
//		if (is_numeric($_POST['idActions_ModuleMaker']) && $_POST['idActions_ModuleMaker'] != '0')		// if this value is an existing database row id, then...
		if (is_numeric($_POST['idActions_ModuleMaker']))							// if this value is an existing database row id, then...
			{ if (! validate($_POST['idActions_ModuleMaker'],20,'0-9')) {exit();} }
		else													// otherwise it's a predefined javascript event, so...	NOTE: this excludes '0' submissions between these two conditions!
			{ if (! validate($_POST['idActions_ModuleMaker'],11,'{+|onLoad|onFocus|onBlur|onMouseOver|onMouseOut|onChange|onKeyPress|onKeyDown|onKeyUp|onClick|onDblClick|onMouseDown|onMouseUp}')) {exit();} }
		if (! validate($_POST['sActions_ModuleMaker'],24,'a-zA-Z0-9_')) { exit(); }
		if (! validate($_POST['sScript_ModuleMaker'],3,'{JS|PHP}')) { exit(); }
// UPDATED 2025/07/29
//		if (! validate($_POST['sAPI_ModuleMaker'],256,'a-zA-Z0-9\(\);,!& _\-')) { exit(); }
		if (! validate($_POST['sAPI_ModuleMaker'],256,'')) { exit(); }
		if (! validate($_POST['idHeader_ModuleMaker'],20,'0-9+')) { exit(); }
		if (! validate($_POST['sHeader_ModuleMaker'],4096,'')) { exit(); }
		if (! validate($_POST['sTable'],7,'{Modules|Objects}')) { exit(); }

		# load the users account info in the global variable
// LEFT OFF - update the '*' to the only fields being returned that are necessary; in this block, we only need 'id' for checkPermission()!!!
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# make changes so the used variables between create/update are the same
$fkCode_HeaderPHP = 0;
$fkCode_HeaderJS = 0;
$fkCode_EventJS = 0;
$sCode = '';
		# NOTE: a '0' value for 'idActions_ModuleMaker' is NOT possible due to the arrangement of validate() checks above, so this will only be a row id -OR- unsaved pre-defined javascript event
		if ($_POST['idActions_ModuleMaker'] == '+') {				# if a 'New' action is being passed, then...					(just store the Action name)
#file_put_contents('debug.txt', "top\n", FILE_APPEND);
			$mTarget = '+';							#    store this value to trigger the CREATE condition below
			$sName = $_POST['sActions_ModuleMaker'];			#    store the sName as the one passed by the user
# REMOVED 2025/07/31
#			$action = array();						#    create a blank array to indicate no Code table record exists
		} else if (! is_numeric($_POST['idActions_ModuleMaker'])) {		# if an unsaved pre-defined javascript event was passed, then...		(just store the Javascript event code)
#file_put_contents('debug.txt', "mid\n", FILE_APPEND);
			$mTarget = '+';							#    store this value to trigger the CREATE condition below
			$sName = $_POST['idActions_ModuleMaker'];			#    store the value of the action (e.g. onLoad, onBlur, etc)
# REMOVED 2025/07/31
#			$action = array();						#    create a blank array to indicate no Code table record exists
$sCode = $_POST['sAPI_ModuleMaker'];
		} else if (is_numeric($_POST['idActions_ModuleMaker'])) {		# otherwise an existing database row id was passed, so we need to UPDATE (check if the submitted code exists)
#file_put_contents('debug.txt', "btm\n", FILE_APPEND);
			$mTarget = 'U';

if ($_POST['idActions_ModuleMaker'] == 0) {			# if we're saving the header to the Module/Library, then...
#file_put_contents('debug.txt', "module\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to find the header id associated with the selected module in the database.";
			$__sInfo['command'] = "SELECT fkCode_HeaderJS,fkCode_HeaderPHP FROM ".DB_PRFX."ModuleMaker_Modules WHERE id=?";
			$__sInfo['values'] = '[i] '.$_POST['idModules_ModuleMaker'];
			$Module = $_LinkDB->prepare($__sInfo['command']);
			$Module->bind_param('i', $_POST['idModules_ModuleMaker']);
			$Module->execute();
			$module = $Module->get_result()->fetch_assoc();

			$fkCode_HeaderPHP = $module['fkCode_HeaderPHP'];
			$fkCode_HeaderJS = $module['fkCode_HeaderJS'];
} else {							# otherwise we're saving the header to a specific Action, so...
#file_put_contents('debug.txt', "action\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to find the code associated with the selected action in the database.";
# UPDATED 2025/07/31
#			$__sInfo['command'] = "SELECT fkCode_".$_POST['sScript_ModuleMaker']." FROM ".DB_PRFX."ModuleMaker_Actions WHERE id=?";
			$__sInfo['command'] = "SELECT fkCode_EventJS,fkCode_HeaderJS,fkCode_HeaderPHP,sName FROM ".DB_PRFX."ModuleMaker_Actions WHERE id=?";
			$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'];
			$Action = $_LinkDB->prepare($__sInfo['command']);
			$Action->bind_param('i', $_POST['idActions_ModuleMaker']);
			$Action->execute();
			$action = $Action->get_result()->fetch_assoc();

# MOVED BELOW 2025/07/31
#			# if the 'Code' foreign key is 0, then we have a CREATE condition, so change the value to trigger the following 'if'
#			if ($action['fkCode_'.$_POST['sScript_ModuleMaker']] == 0) { $mTarget = '+'; }
#			# otherwise we need to UPDATE below
#			else { $mTarget = 'U'; }

$fkCode_HeaderPHP = $action['fkCode_HeaderPHP'];
$fkCode_HeaderJS = $action['fkCode_HeaderJS'];
# UPDATED 2025/07/31
#$fkCode_EventJS = $action['fkCode_'.$_POST['sScript_ModuleMaker']];
$fkCode_EventJS = $action['fkCode_EventJS'];
			$sName = ($_POST['sActions_ModuleMaker'] != '') ? $_POST['sActions_ModuleMaker'] : $action['sName'];			# if the Action is being renamed, then...
}
		}


		# save the file header (if it has a value)
		if ($_POST['idHeader_ModuleMaker'] == '+' && $_POST['sHeader_ModuleMaker'] != '') {
#file_put_contents('debug.txt', "creating header\n", FILE_APPEND);
			# save the submitted code first so we can get its ID number to save in the related table below
			# WARNING: this MUST come before the SQL INSERT call due to dependency
			$__sInfo['error'] = "Failed to create a new action header code record in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Code (sCode) VALUES (?)";
			$__sInfo['values'] = '[s] '.$_POST['sHeader_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('s', $_POST['sHeader_ModuleMaker']);
			$stmt->execute();
# UPDATED 2025/07/29
#			$fkCode = $stmt->insert_id;
			if ($_POST['sScript_ModuleMaker'] == 'JS') { $fkCode_HeaderJS = $stmt->insert_id; } else { $fkCode_HeaderPHP = $stmt->insert_id; }

# REMOVED 2025/07/31
#			if (count($action) > 0) { $mTarget = '-'; }					// if a database row id was ACTUALLY passed, then change this value again to trigger the UPDATE event below
# UPDATED 2025/07/29
#		} else {
		} else if ($_POST['idHeader_ModuleMaker'] != '+') {					// NOTE: we do NOT want to check for 'sHeader' here in case the user is getting rid of it
#file_put_contents('debug.txt', "updating header\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to update an existing action header code in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Code SET sCode=? WHERE id=?";
# UPDATED 2025/07/29
#			$__sInfo['values'] = '[s] '.$_POST['sHeader_ModuleMaker'].', [i] '.$action['fkCode_'.$_POST['sScript_ModuleMaker']];
			$__sInfo['values'] = '[s] '.$_POST['sHeader_ModuleMaker'].', [i] '.$_POST['idHeader_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/07/29
#			$stmt->bind_param('si', $_POST['sHeader_ModuleMaker'], $action['fkCode_'.$_POST['sScript_ModuleMaker']]);
			$stmt->bind_param('si', $_POST['sHeader_ModuleMaker'], $_POST['idHeader_ModuleMaker']);
			$stmt->execute();

# REMOVED - we need to execute code below as well
#			echo "<s><msg>The action code has been updated successfully!</msg></s>";
#			exit;
# UPDATED 2025/07/29
#			$fkCode = $action['fkCode_'.$_POST['sScript_ModuleMaker']];
			if ($_POST['sScript_ModuleMaker'] == 'JS') { $fkCode_HeaderJS = $_POST['idHeader_ModuleMaker']; } else { $fkCode_HeaderPHP = $_POST['idHeader_ModuleMaker']; }
		}

		# if this is a Javascript event, then save that code as well
		if ($sCode != '') {
#file_put_contents('debug.txt', "creating JS event\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to create a new action code record in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Code (sCode) VALUES (?)";
			$__sInfo['values'] = '[s] '.$sCode;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('s', $sCode);
			$stmt->execute();

			$fkCode_EventJS = $stmt->insert_id;
		} else if ($fkCode_EventJS != 0) {
#file_put_contents('debug.txt', "updating JS event\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to update an existing action code in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Code SET sCode=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sAPI_ModuleMaker'].', [i] '.$fkCode_EventJS;
#file_put_contents('debug.txt', '[s] |'.$_POST['sAPI_ModuleMaker'].'|, [i] |'.$fkCode_EventJS."|\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('si', $_POST['sAPI_ModuleMaker'], $fkCode_EventJS);
			$stmt->execute();
		}

// VER2 - add created date columns in the db to see the progression of coding; that way things can be rolled back. just disable the records when a new one gets added

// LEFT OFF - update the code using the '+' throughout the project; this is an easy way to know whether or not to create or update!
		# create the Action record
		if ($mTarget == '+') {							// we have a CREATE condition
#file_put_contents('debug.txt', "create action\n", FILE_APPEND);
			# save the action now that we have the Code ID
			$__sInfo['error'] = "Failed to create a new action in the database.";
# UPDATED PRE-2025/07/29
#			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Actions (fk".$_POST['sTable'].",sName,sAPI,sScript,sCode) VALUES (?,?,?,?,?)";		# NOTE: without specifying the other 'foreign key', it will default to '0' upon creation of record
#			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Actions (fk".$_POST['sTable'].",sName,sScript,sCode) VALUES (?,?,?,?)";		# NOTE: without specifying the other 'foreign key', it will default to '0' upon creation of record
# UPDATED 2025/07/29
#			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Actions (fk".$_POST['sTable'].",fkCode_".$_POST['sScript_ModuleMaker'].",sName) VALUES (?,$fkCode,?)";		# NOTE: without specifying the other 'foreign key', it will default to '0' upon creation of record
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Actions (fk".$_POST['sTable'].",fkCode_EventJS,fkCode_HeaderJS,fkCode_HeaderPHP,sName) VALUES (?,$fkCode_EventJS,$fkCode_HeaderJS,$fkCode_HeaderPHP,?)";		# NOTE: without specifying the other 'foreign key', it will default to '0' upon creation of record
# UPDATED PRE-2025/07/29
#			$__sInfo['values'] = '[i] '.$_POST['fk'.$_POST['sTable'].'_ModuleMaker'].', [s] '.$sName.', [s] '.$_POST['sAPI_ModuleMaker'].', [s] '.$_POST['sScript_ModuleMaker'].', [s] '.$_POST['sHeader_ModuleMaker'];
#			$__sInfo['values'] = '[i] '.$_POST['fk'.$_POST['sTable'].'_ModuleMaker'].', [s] '.$sName.', [s] '.$_POST['sScript_ModuleMaker'].', [s] '.$_POST['sHeader_ModuleMaker'];
			$__sInfo['values'] = '[i] '.$_POST['id'.$_POST['sTable'].'_ModuleMaker'].', [s] '.$sName;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
# UPDATED PRE-2025/07/29
#			$stmt->bind_param('issss', $_POST['fk'.$_POST['sTable'].'_ModuleMaker'], $sName, $_POST['sAPI_ModuleMaker'], $_POST['sScript_ModuleMaker'], $_POST['sHeader_ModuleMaker']);
			$stmt->bind_param('is', $_POST['id'.$_POST['sTable'].'_ModuleMaker'], $sName);
			$stmt->execute();

			echo "<s><msg>The action has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {								// we have an UPDATE condition
#file_put_contents('debug.txt', "update action\n", FILE_APPEND);
# UPDATED PRE-2025/07/29
#			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET sAPI=?,sScript=?,sCode=? WHERE id=?";
#			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET sScript=?,sCode=? WHERE id=?";
	#		if ($sName == '') {
			if ($_POST['idActions_ModuleMaker'] == 0) {
#file_put_contents('debug.txt', "update module header\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to update the Module/Library header in the database.";
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Modules SET fkCode_HeaderJS=".$fkCode_HeaderJS.",fkCode_HeaderPHP=".$fkCode_HeaderPHP." WHERE id=?";
				$__sInfo['values'] = '[i] '.$_POST['idModules_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('i', $_POST['idModules_ModuleMaker']);
			} else {
#file_put_contents('debug.txt', "update action\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to update an existing action in the database.";
# UPDATED PRE-2025/07/29
#				$__sInfo['values'] = '[s] '.$_POST['sAPI_ModuleMaker'].', [s] '.$_POST['sScript_ModuleMaker'].', [s] '.$_POST['sHeader_ModuleMaker'].', [i] '.$_POST['idActions_ModuleMaker'];
#				$__sInfo['values'] = '[s] '.$_POST['sScript_ModuleMaker'].', [s] '.$_POST['sHeader_ModuleMaker'].', [i] '.$_POST['idActions_ModuleMaker'];
# UPDATED 2025/07/29
#				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET fkCode_".$_POST['sScript_ModuleMaker']."=".$fkCode." WHERE id=?";
#				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET fkCode_EventJS=".$fkCode_EventJS.",fkCode_HeaderJS=".$fkCode_HeaderJS.",fkCode_HeaderPHP=".$fkCode_HeaderPHP." WHERE id=?";
#				$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'];
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET fkCode_EventJS=".$fkCode_EventJS.",fkCode_HeaderJS=".$fkCode_HeaderJS.",fkCode_HeaderPHP=".$fkCode_HeaderPHP.",sName=? WHERE id=?";
				$__sInfo['values'] = '[s] '.$sName.', [i] '.$_POST['idActions_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$stmt = $_LinkDB->prepare($__sInfo['command']);
# UPDATED PRE-2025/07/29
#				$stmt->bind_param('sssi', $_POST['sAPI_ModuleMaker'], $_POST['sScript_ModuleMaker'], $_POST['sHeader_ModuleMaker'], $_POST['idActions_ModuleMaker']);
#				$stmt->bind_param('ssi', $_POST['sScript_ModuleMaker'], $_POST['sHeader_ModuleMaker'], $_POST['idActions_ModuleMaker']);
	#			$stmt->bind_param('i', $_POST['idActions_ModuleMaker']);
				$stmt->bind_param('si', $sName, $_POST['idActions_ModuleMaker']);
	#		} else {
	#			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET sName=? WHERE id=?";
	#			$__sInfo['values'] = '[s] '.$sName.', [i] '.$_POST['idActions_ModuleMaker'];
	#			$stmt = $_LinkDB->prepare($__sInfo['command']);
	#			$stmt->bind_param('si', $sName, $_POST['idActions_ModuleMaker']);
			}
			$stmt->execute();

			echo "<s><msg>The action has been updated successfully!</msg><data  fkCode_HeaderJS='".$fkCode_HeaderJS."' fkCode_HeaderPHP='".$fkCode_HeaderPHP."' /></s>";
		}
		exit();




	# "Delete" the Selected Object
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing language in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Actions SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The action has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'parameters':
	# Load the Saved Action Parameters
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "LP\n_POST\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (array_key_exists('id', $_POST)) { $id = $_POST['id'];}			# if we were passed a specific id, then we need to use that
		else { $id = $_POST['idActions_ModuleMaker']; }					# otherwise, lets use the default form value for the actions
		if (! validate($id,20,'0-9')) { exit(); }
#file_put_contents('debug.txt', "01\n", FILE_APPEND);

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "03\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact


		# 1. Obtain the associated tabs
		$__sInfo['error'] = "Failed to find the parameters associated with the selected action in the database.";
# UPDATED ?
#		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Parameters WHERE fkActions=? ORDER BY nIndex ASC";
#		$__sInfo['command'] = "
#			SELECT
#				tblParameters.*,tblValues.fkObjects,tblObjects.sName as sObject,tblValues.sValue AS sValue
#			FROM
#				".DB_PRFX."ModuleMaker_Operations tblOperations
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Parameters tblParameters ON tblOperations.fkActions=tblParameters.fkActions
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Values tblValues ON tblParameters.id=tblValues.fkParameters
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblValues.fkObjects=tblObjects.id
#			WHERE
#				tblOperations.id=?
#			ORDER BY
#				tblParameters.nIndex ASC";
# UPDATED 2025/09/11 - no clue why this was so complex when we just need the id and sName values
#		$__sInfo['command'] = "
#			SELECT
#				tblParameters.*,tblValues.fkObjects,tblObjects.sName as sObject,tblValues.sValue
#			FROM
#				".DB_PRFX."ModuleMaker_Parameters tblParameters
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Values tblValues ON tblParameters.id=tblValues.fkParameters
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblValues.fkObjects=tblObjects.id
#			WHERE
#				tblParameters.fkActions=? AND tblParameters.bDisabled=0
#			ORDER BY
#				tblParameters.nIndex ASC";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Parameters WHERE fkActions=? AND bDisabled=0 ORDER BY nIndex ASC";
		$__sInfo['values'] = '[i] '.$id;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$Parameters = $_LinkDB->prepare($__sInfo['command']);
		$Parameters->bind_param('i', $id);
		$Parameters->execute();
		$Parameters = $Parameters->get_result();
#file_put_contents('debug.txt', "afterwards\n", FILE_APPEND);

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<parameters>\n";
		while ($parameter = $Parameters->fetch_assoc())
#			{ echo "	   <parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".$parameter['sDefault']."\" />\n"; }
			{
#file_put_contents('debug.txt', "id |".$id."|\n	   <parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".safeXML($parameter['sDefault'])."\" fkObjects=\"".$parameter['fkObjects']."\" sObject=\"".$parameter['sObject']."\" sValue=\"".safeXML($parameter['sValue'])."\" />\n", FILE_APPEND);
# UPDATED 2025/09/11
# echo "	   <parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".safeXML($parameter['sDefault'])."\" fkObjects=\"".$parameter['fkObjects']."\" sObject=\"".$parameter['sObject']."\" sValue=\"".safeXML($parameter['sValue'])."\" />\n"; }
 echo "	   <parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" />\n"; }
		echo "	</parameters>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'parameter':
	# Load the Saved Action Parameters
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact


		# 1. find the parameter in the database
		$__sInfo['error'] = "Failed to find the selected parameter of the action in the database.";
		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Parameters WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$Parameter = $_LinkDB->prepare($__sInfo['command']);
		$Parameter->bind_param('i', $_POST['id']);
		$Parameter->execute();
		$parameter = $Parameter->get_result()->fetch_assoc();

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".safeXML($parameter['sDefault'])."\" />\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Save the New Action Parameter
	} else if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }
		if (! validate($_POST['idActions_ModuleMaker'],20,'0-9')) { exit(); }
		if (! validate($_POST['idParameters_ModuleMaker'],20,'0-9|')) { exit(); }
		if (array_key_exists('nIndex', $_POST)) { if (! validate($_POST['nIndex'],3,'0-9')) {exit();} }
		if (! validate($_POST['sParameters_ModuleMaker'],24,'a-zA-Z0-9_')) { exit(); }
		if (! validate($_POST['sDataType_ModuleMaker'],1,'{b|e|E|m|M|n|o|s}')) { exit(); }
# UPDATED 2025.06.03 - restore back to 32 once we create a textbox for "all valid values"
#		if (! validate($_POST['sDefault_ModuleMaker'],32,'')) { exit(); }
		if (! validate($_POST['sDefault_ModuleMaker'],48,'')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact


		# NOTE: we ONLY need a creation mechanism here since we are NOT going to allow updating of this!
		if (array_key_exists('nIndex', $_POST)) {
			$__sInfo['error'] = "Failed to create a new action parameter in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Parameters (fkActions,nIndex,sName,sDataType,sDefault) VALUES (?,?,?,?,?)";
			$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'].', [i] '.$_POST['nIndex'].', [s] '.$_POST['sParameters_ModuleMaker'].', [s] '.$_POST['sDataType_ModuleMaker'].', [s] '.$_POST['sDefault_ModuleMaker'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('iisss', $_POST['idActions_ModuleMaker'], $_POST['nIndex'], $_POST['sParameters_ModuleMaker'], $_POST['sDataType_ModuleMaker'], $_POST['sDefault_ModuleMaker']);
			$stmt->execute();

			echo "<s><msg>The parameter has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		# otherwise...
		} else {
			if (strpos($_POST['idParameters_ModuleMaker'], '|') === false) {
				# we need to update any adjustments to the parameter values
				$__sInfo['error'] = "Failed to update an existing action parameter in the database.";
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Parameters SET sName=?,sDataType=?,sDefault=? WHERE id=?";
				$__sInfo['values'] = '[s] '.$_POST['sParameters_ModuleMaker'].', [s] '.$_POST['sDataType_ModuleMaker'].', [s] '.$_POST['sDefault_ModuleMaker'].', [i] '.$_POST['id'];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('sssi', $_POST['sParameters_ModuleMaker'], $_POST['sDataType_ModuleMaker'], $_POST['sDefault_ModuleMaker'], $_POST['id']);
				$stmt->execute();
				echo "<s><msg>The parameter values have been updated successfully!</msg></s>";
			} else {
				# we need to update the parameters ordering
				$parameters = explode('|', $_POST['idParameters_ModuleMaker']);
				$i = 0;
				foreach ($parameters as $parameter) {
					$__sInfo['error'] = "Failed to update an existing action parameter ordering in the database.";
					$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Parameters SET nIndex=? WHERE id=?";
					$__sInfo['values'] = '[i] '.$i.', [i] '.$parameter;
					$stmt = $_LinkDB->prepare($__sInfo['command']);
					$stmt->bind_param('ii', $i, $parameter);
					$stmt->execute();

					$i++;
				}
				echo "<s><msg>The parameter ordering has been updated successfully!</msg></s>";
			}
		}
		exit();




	# Disable the selected Parameter
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing operation in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Parameters SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The parameter has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    case 'operations':
	# Load the Saved Operations
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idActions_ModuleMaker'],20,'0-9')) { exit(); }
		if (! validate($_POST['sScript_ModuleMaker'],3,'{JS|PHP}')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }

#file_put_contents('debug.txt', "LO 1\n".print_r($_POST, true), FILE_APPEND);

#		# 1. Obtain the selected actions' order-of-operations
#		$__sInfo['error'] = "Failed to find the requested operations in the database.";
##		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Operations WHERE fkActions=? OR fkCode=? ORDER BY nIndex ASC";
#		$__sInfo['command'] = "
#			SELECT
#				tblOperations.id,IF(tblOperations.fkActions>0, tblActions.sName, 'Custom') AS sName
#			FROM
#				".DB_PRFX."ModuleMaker_Operations tblOperations
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id
#			WHERE
#				tblOperations.fkActions_Parent=?
#			ORDER BY
#				tblOperations.nIndex ASC";
##				tblOperations.fkActions=? OR tblOperations.fkCode=?
##		$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'].', [i] '.$_POST['idActions_ModuleMaker'];
#		$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'];
#		$Operations = $_LinkDB->prepare($__sInfo['command']);
##		$Operations->bind_param('ii', $_POST['idActions_ModuleMaker'], $_POST['idActions_ModuleMaker']);
#		$Operations->bind_param('i', $_POST['idActions_ModuleMaker']);
#		$Operations->execute();
#		$Operations = $Operations->get_result();
#file_put_contents('debug.txt', "LO 2\ncommand |".$__sInfo['command']."|\nvalues\n|".$__sInfo['values']."|\n", FILE_APPEND);


		# 2. Obtain the actions' order-of-operations API's & code
		$__sInfo['error'] = "Failed to find the API's and code associated with the selected action in the database.";
# UPDATED pre-2025/07/25
#		$__sInfo['command'] = "SELECT id,sLanguage FROM ".DB_PRFX."ModuleMaker_Languages WHERE fkObjects=?";
# UPDATED 2025/07/25
#		$__sInfo['command'] = "
#			SELECT
#				tblOperations.id,IF(tblOperations.fkActions>0, tblActions.sName, IF(LENGTH(tblCode.sCode)<8, tblCode.sCode,'Custom')) AS sName,IF(tblOperations.fkCode>0, tblCode.sCode, '') AS sCode
#			FROM
#				".DB_PRFX."ModuleMaker_Operations tblOperations
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
#			WHERE
#				tblOperations.fkActions_Parent=?
#			ORDER BY
#				tblOperations.nIndex ASC";
# UPDATED pre-2025/07/25
#				tblOperations.id,IF(tblOperations.fkActions>0, tblActions.sName, 'Custom') AS sName,IF(tblOperations.fkCode>0, tblCode.sCode, '') AS sCode
#				tblOperations.fkActions=? OR tblOperations.fkCode=?
		$__sInfo['command'] = "
			SELECT
				tblOperations.id,IF(tblOperations.fkActions>0, tblActions.sName, IF(LENGTH(tblCode.sCode)<8, tblCode.sCode, 'Custom')) AS sName,IF(tblOperations.fkCode>0, tblCode.sCode, '') AS sCode
			FROM
				".DB_PRFX."ModuleMaker_Operations tblOperations
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
			WHERE
				tblOperations.fkActions_Parent=? AND tblOperations.sScript=? AND tblOperations.bDisabled=0
			ORDER BY
				tblOperations.nIndex ASC";
#		$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'].', [i] '.$_POST['idActions_ModuleMaker'];
		$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'].', [s] '.$_POST['sScript_ModuleMaker'];
		$List = $_LinkDB->prepare($__sInfo['command']);
#		$List->bind_param('ii', $_POST['idActions_ModuleMaker'], $_POST['idActions_ModuleMaker']);
		$List->bind_param('is', $_POST['idActions_ModuleMaker'], $_POST['sScript_ModuleMaker']);
		$List->execute();
		$List = $List->get_result();
#file_put_contents('debug.txt', "LO 3\n", FILE_APPEND);


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<operations>\n";						# these are for the order-of-operations <select>
#		while ($operation = $Operations->fetch_assoc())
#			{
#file_put_contents('debug.txt', "LO i1 |<operation id=\"".$operation['id']."\" sName=\"".$operation['sName']."\" />|\n", FILE_APPEND);
# echo "	   <operation id=\"".$operation['id']."\" sName=\"".$operation['sName']."\" />\n"; }
		while ($item = $List->fetch_assoc())
			{
#file_put_contents('debug.txt', "LO i1 |<operation id=\"".$item['id']."\" sName=\"".$item['sName']."\" />|\n", FILE_APPEND);
 echo "	   <operation id=\"".$item['id']."\" sName=\"".$item['sName']."\" />\n"; }
		echo "	</operations>\n";
		echo "	<list>\n";							# these are for the order-of-operations <ul>
		$List->data_seek(0);							# reset the SQL record pointer back to the first record in the results list to re-process in this 'foreach' loop
		while ($item = $List->fetch_assoc()) {
			if ($item['sName'] == 'Custom' || $item['sName'] == 'Load' || $item['sName'] == 'Save' || $item['sName'] == 'Delete' || $item['sName'] == 'Disable') {
#file_put_contents('debug.txt', "LO i2-top |<item id=\"".$item['id']."\" sName=\"".$item['sName']."\">".safeXML($item['sCode'])."</item>|\n", FILE_APPEND);
				echo "		<item id=\"".$item['id']."\" sName=\"".$item['sName']."\">".safeXML($item['sCode'])."</item>\n";
			} else {
#file_put_contents('debug.txt', "LO i2-btm |<item id=\"".$item['id']."\" sName=\"".$item['sName']."\" />|\n", FILE_APPEND);
				echo "		<item id=\"".$item['id']."\" sName=\"".$item['sName']."\">\n";

				# 3. Obtain the API of the iterated operation
				$__sInfo['error'] = "Failed to find the API's and code associated with the selected action in the database.";
#				$__sInfo['command'] = "SELECT id,sLanguage FROM ".DB_PRFX."ModuleMaker_Languages WHERE fkObjects=?";
				$__sInfo['command'] = "
					SELECT
						tblParameters.id,tblParameters.sName,tblParameters.sDataType,tblParameters.sDefault,tblValues.fkObjects,tblObjects.sName as sObject,tblValues.sValue
					FROM
						".DB_PRFX."ModuleMaker_Operations tblOperations
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Parameters tblParameters ON tblOperations.fkActions=tblParameters.fkActions
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Values tblValues ON tblOperations.id=tblValues.fkOperations AND tblParameters.id=tblValues.fkParameters
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Objects tblObjects ON tblValues.fkObjects=tblObjects.id
					WHERE
						tblOperations.id=?
					ORDER BY
						tblParameters.nIndex ASC";
# UPDATED 2025/09/11
#						".DB_PRFX."ModuleMaker_Values tblValues ON tblParameters.id=tblValues.fkParameters
				$__sInfo['values'] = '[i] '.$item['id'];
				$Parameters = $_LinkDB->prepare($__sInfo['command']);
				$Parameters->bind_param('i', $item['id']);
				$Parameters->execute();
				$Parameters = $Parameters->get_result();

				while ($parameter = $Parameters->fetch_assoc())
					{
#file_put_contents('debug.txt', "LO i2b |<parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".safeXML($parameter['sDefault'])."\" fkObjects=\"".$parameter['fkObjects']."\" sObject=\"".$parameter['sObject']."\" sValue=\"".safeXML($parameter['sValue'])."\" />|\n", FILE_APPEND);
 echo "	   <parameter id=\"".$parameter['id']."\" sName=\"".$parameter['sName']."\" sDataType=\"".$parameter['sDataType']."\" sDefault=\"".safeXML($parameter['sDefault'])."\" fkObjects=\"".$parameter['fkObjects']."\" sObject=\"".$parameter['sObject']."\" sValue=\"".safeXML($parameter['sValue'])."\" />\n"; }

				echo "		</item>\n";
			}
		}
		echo "	</list>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'operation':
	# Load the Selected Operation
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact
		$__sInfo['error'] = "Failed to find the code associated with the saved operation in the database.";
# UPDATED 2025/09/03
#		$__sInfo['command'] = "SELECT bInline FROM ".DB_PRFX."ModuleMaker_Operations WHERE id=?";
		$__sInfo['command'] = "
			SELECT
				tblModules.sName,tblOperations.fkActions,tblOperations.bInline
			FROM
				".DB_PRFX."ModuleMaker_Operations tblOperations
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Modules tblModules ON tblActions.fkModules=tblModules.id
			WHERE
				tblOperations.id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$Operations = $_LinkDB->prepare($__sInfo['command']);
		$Operations->bind_param('i', $_POST['id']);
		$Operations->execute();
		$operation = $Operations->get_result()->fetch_assoc();

		echo "<s><data sName=\"".$operation['sName']."\" fkActions='".$operation['fkActions']."' bInline='".$operation['bInline']."' /></s>";
		exit();




	# Save the Operation Action
	} else if ($_POST['A'] == 'save') {
#file_put_contents('debug.txt', "SO\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idActions_ModuleMaker'],20,'0-9')) { exit(); }
		if (is_numeric($_POST['idActions2_ModuleMaker']))		# if this value is an existing database row id, then...
			{ if (! validate($_POST['idActions2_ModuleMaker'],20,'0-9')) {exit();} }
		else													# otherwise it's a predefined javascript event, so...	NOTE: this excludes '0' submissions between these two conditions!
// UPDATED 2025/07/16 - no clue what the '+' is supposed to be for
//			{ if (! validate($_POST['idActions2_ModuleMaker'],11,'{+|Custom|Load|Save|Delete}')) {exit();} }
			{ if (! validate($_POST['idActions2_ModuleMaker'],7,'{Custom|Load|Save|Delete|Disable}')) {exit();} }
		if (! validate($_POST['sScript_ModuleMaker'],3,'{JS|PHP}')) { exit(); }
		if (! validate($_POST['idOperations_ModuleMaker'],20,'0-9|')) { exit(); }
		if (array_key_exists('nIndex', $_POST)) { if (! validate($_POST['nIndex'],3,'0-9')) {exit();} }
		if (array_key_exists('sTable', $_POST)) { if (! validate($_POST['sTable'],7,'{Actions|Code}')) {exit();} }
		if (array_key_exists('id', $_POST)) {
			if (! validate($_POST['id'],20,'0-9')) { exit(); }					# validate the value itself
			if (! validate($_POST['sCode'.$_POST['id'].'_ModuleMaker'],3000,'')) { exit(); }	# along with it's associated code block
		}
		if (! validate($_POST['idInline_ModuleMaker'],1,'{0|1}')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact
#echo "<s><msg>DEBUG: the action was saved in the order of operations.</msg><data id='1234' /></s>";
#exit();

		if (array_key_exists('nIndex', $_POST) || array_key_exists('id', $_POST)) {				# if we're adding an operation to the list -OR- updating a code <textarea> in 'ulOperations', then...
			if ($_POST['sTable'] == 'Code') {				#   if we're adding a pre-defined custom, load, save, delete operation, then...
#file_put_contents('debug.txt', "adjusting custom code\n", FILE_APPEND);
				if (! array_key_exists('id', $_POST)) {			#      if we're CREATING the initial record, then...
					# if 'custom' was passed, update the value for the initial save so we can create a record that can be updated with the actual code later
					if ($_POST['idActions2_ModuleMaker'] == 'Custom') { $_POST['idActions2_ModuleMaker'] = "// Enter The Custom Code...\n"; }

					# save the submitted code first so we can get its ID number to save in the related table below
					# WARNING: this MUST come before the SQL INSERT call due to dependency
					$__sInfo['error'] = "Failed to create a new action code record in the database.";
					$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Code (sCode) VALUES (?)";
					$__sInfo['values'] = '[s] '.$_POST['idActions2_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
					$stmt = $_LinkDB->prepare($__sInfo['command']);
					$stmt->bind_param('s', $_POST['idActions2_ModuleMaker']);
					$stmt->execute();
					$fk = $stmt->insert_id;
				} else {						#     if we're UPDATING the code <textarea> in 'ulOperations', then...	NOTE: this is NOT for pre-defined load, save, delete - ONLY custom code!
					$__sInfo['error'] = "Failed to find the code associated with the saved operation in the database.";
					$__sInfo['command'] = "SELECT fkCode FROM ".DB_PRFX."ModuleMaker_Operations WHERE id=?";
					$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
					$Code = $_LinkDB->prepare($__sInfo['command']);
					$Code->bind_param('i', $_POST['id']);
					$Code->execute();
					$code = $Code->get_result()->fetch_assoc();

					$__sInfo['error'] = "Failed to update an existing action code in the database.";
					$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Code SET sCode=? WHERE id=?";
					$__sInfo['values'] = '[s] '.$_POST['sCode'.$_POST['id'].'_ModuleMaker'].', [i] '.$code['fkCode'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
					$stmt = $_LinkDB->prepare($__sInfo['command']);
					$stmt->bind_param('si', $_POST['sCode'.$_POST['id'].'_ModuleMaker'], $code['fkCode']);
					$stmt->execute();

					echo "<s><msg>The operation custom code has been updated successfully!</msg></s>";
					exit;
				}
			} else if ($_POST['sTable'] == 'Actions') {			#   if we are adding/updating an existing saved action to the operations list, then...
#file_put_contents('debug.txt', "adding/updating existing saved action\n", FILE_APPEND);
				$fk = $_POST['idActions2_ModuleMaker'];			#      store the database row id of the action
			}
		}

		# NOTE: we ONLY need a creation mechanism here since we are NOT going to allow updating of this!
		if (array_key_exists('nIndex', $_POST) && ! array_key_exists('id', $_POST)) {
#file_put_contents('debug.txt', "CREATING\n", FILE_APPEND);
			$__sInfo['error'] = "Failed to create a new action operation in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Operations (fkActions_Parent,fk".$_POST['sTable'].",sScript,nIndex,bInline) VALUES (?,?,?,?,?)";		# NOTE: without specifying the other 'foreign key', it will default to '0' upon creation of record
			$__sInfo['values'] = '[i] '.$_POST['idActions_ModuleMaker'].', [i] '.$fk.', [s] '.$_POST['sScript_ModuleMaker'].', [i] '.$_POST['nIndex'].', [i] '.$_POST['idInline_ModuleMaker'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('iisii', $_POST['idActions_ModuleMaker'], $fk, $_POST['sScript_ModuleMaker'], $_POST['nIndex'], $_POST['idInline_ModuleMaker']);
			$stmt->execute();

			echo "<s><msg>The operation has been added successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		# otherwise we need to save the operations ordering
		} else {
#file_put_contents('debug.txt', "UPDATING\n", FILE_APPEND);
			$parameters = explode('|', $_POST['idOperations_ModuleMaker']);

			$i = 0;
#file_put_contents('debug.txt', "values :".$i.":".$_POST['idOperations_ModuleMaker'].":\n", FILE_APPEND);
			foreach ($parameters as $parameter) {							# if we're updating the operations ordering, then...
				$__sInfo['error'] = "Failed to update an existing action operation in the database.";
				if (count($parameters) > 1) {
					$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Operations SET nIndex=? WHERE id=?";
					$__sInfo['values'] = '[i] '.$i.', [i] '.$parameter;
					$stmt = $_LinkDB->prepare($__sInfo['command']);
					$stmt->bind_param('ii', $i, $parameter);
				} else {									# otherwise we're updating it bInline value, so...
					$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Operations SET bInline=? WHERE id=?";
					$__sInfo['values'] = '[i] '.$i.', [i] '.$_POST['idInline_ModuleMaker'].', [i] '.$parameter;
					$stmt = $_LinkDB->prepare($__sInfo['command']);
					$stmt->bind_param('ii', $_POST['idInline_ModuleMaker'], $parameter);
				}
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$stmt->execute();

				$i++;
			}
			if (count($parameters) > 1)
				{ echo "<s><msg>The operations ordering has been updated successfully!</msg></s>"; }
			else
				{ echo "<s><msg>The operation has been updated successfully!</msg></s>"; }
		}
		exit();




	# Disable the selected Operation
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing operation in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Operations SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The operation has been deleted successfully!</msg></s>";
		exit();




	# Populate the Operation Parameter
	} else if ($_POST['A'] == 'populate') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idModule'],20,'0-9')) { exit(); }
		if (! validate($_POST['idParameter'],20,'0-9')) { exit(); }
		if (! validate($_POST['sDataType'],1,'{b|e|n|o|s|m}')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact


		# 1. If we were passed 'm' as the data type, then update it to 'o'
		if ($_POST['sDataType'] == 'm') { $_POST['sDataType'] = 'o'; }

		# 2. Obtain all the matches objects for the passed data type
		$__sInfo['error'] = "Failed to find the data type associated with the API parameter in the database.";
#		$__sInfo['command'] = "SELECT fkCode FROM ".DB_PRFX."ModuleMaker_Objects WHERE sType=?";
		$__sInfo['command'] = "
			SELECT
				tblObjects.id,tblObjects.sName
			FROM
				".DB_PRFX."ModuleMaker_Modules tblModules
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Tabs tblTabs ON tblModules.id=tblTabs.fkModules
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Groups tblGroups ON tblTabs.id=tblGroups.fkTabs
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblGroups.id=tblObjects.fkGroups
			WHERE
				tblModules.id=? AND tblObjects.sType=?
			ORDER BY
				tblObjects.sName ASC";
		$__sInfo['values'] = '[i] '.$_POST['idModule'].', [s] '.$_POST['sDataType'];
		$Objects = $_LinkDB->prepare($__sInfo['command']);
		$Objects->bind_param('is', $_POST['idModule'], $_POST['sDataType']);
		$Objects->execute();
		$Objects = $Objects->get_result();


		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<objects>\n";
		while ($object = $Objects->fetch_assoc())
			{ echo "	   <object id=\"".$object['id']."\" sName=\"".$object['sName']."\" />\n"; }
		echo "	</objects>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Assign the Operation Value
	} else if ($_POST['A'] == 'assign') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idOperations'],20,'0-9')) { exit(); }
		if (! validate($_POST['idParameters'],20,'0-9')) { exit(); }
		if (is_numeric($_POST['sValue']))					# if this value is an object id, then...
			{ if (! validate($_POST['sValue'],20,'0-9')) {exit();} }
		else									# otherwise it's an explicit string value, so...
			{ if (! validate($_POST['sValue'],32,'')) {exit();} }


		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact


		# 1. Lets see if there is an existing record for this assignment
#		if ($_POST['Parameter'.$_POST['idParameters'].'_ModuleMaker'] == '+') {	# if we need to add an explicit string value, then...
#			$mTarget = '+';							#   indicate we need to CREATE a record
#			$mValue = $_POST['sValue'];					#   store the STRING value
#		} else {								# otherwise we need to check if the parameter already has an existing SAVED value record
			$__sInfo['error'] = "Failed to find the code associated with the selected action in the database.";
#			if (is_numeric($_POST['sValue'])) {				#   if the submitted value is a NUMERIC id value, then...
#				$__sInfo['command'] = "SELECT id FROM ".DB_PRFX."ModuleMaker_Values WHERE fkParameters=? AND fkObjects=?";
#				$__sInfo['values'] = '[i] '.$_POST['idParameters'].', [i] '.$_POST['sValue'];
#				$Assignment = $_LinkDB->prepare($__sInfo['command']);
#				$Assignment->bind_param('ii', $_POST['idParameters'], $_POST['sValue']);
#			} else {							#   if the submitted value is a STRING value, then...
#				$__sInfo['command'] = "SELECT id FROM ".DB_PRFX."ModuleMaker_Values WHERE fkParameters=? AND sValue=?";
#				$__sInfo['values'] = '[i] '.$_POST['idParameters'].', [s] '.$_POST['sValue'];
#				$Assignment = $_LinkDB->prepare($__sInfo['command']);
#				$Assignment->bind_param('is', $_POST['idParameters'], $_POST['sValue']);
#			}
# UPDATED 2025/09/11
#				$__sInfo['command'] = "SELECT id,sValue FROM ".DB_PRFX."ModuleMaker_Values WHERE fkParameters=?";
#				$__sInfo['values'] = '[i] '.$_POST['idParameters'];
#				$Assignment = $_LinkDB->prepare($__sInfo['command']);
#				$Assignment->bind_param('i', $_POST['idParameters']);
				$__sInfo['command'] = "SELECT id,sValue FROM ".DB_PRFX."ModuleMaker_Values WHERE fkOperations=? AND fkParameters=?";
				$__sInfo['values'] = '[i] '.$_POST['idOperations'].', [i] '.$_POST['idParameters'];
				$Assignment = $_LinkDB->prepare($__sInfo['command']);
				$Assignment->bind_param('ii', $_POST['idOperations'], $_POST['idParameters']);
			$Assignment->execute();
			$Assignment = $Assignment->get_result();

			if ($Assignment->num_rows === 0) {				#   if no record exists, then...
				$mTarget = '+';						#     indicate we need to CREATE a record
#				$mValue = $_POST['sValue'];				#     store the submitted value (could be string or numeric)
			} else {							#   otherwise there is a record, so...
				$assignment = $Assignment->fetch_assoc();		#     store the database row id
				$mTarget = 'U';						#     indicate we need to UPDATE a record
			}
#		}


		# NOTE: we ONLY need a creation mechanism here since we are NOT going to allow updating of this!
		if ($mTarget == '+') {
			$__sInfo['error'] = "Failed to create a new operation parameter value in the database.";
			if (is_numeric($_POST['sValue'])) {
				$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Values (fkOperations,fkParameters,fkObjects) VALUES (?,?,?)";	# NOTE: without specifying the sValue, it will default to '' upon creation of record
				$__sInfo['values'] = '[i] '.$_POST['idOperations'].', [i] '.$_POST['idParameters'].', [i] '.$_POST['sValue'];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('iii', $_POST['idOperations'], $_POST['idParameters'], $_POST['sValue']);
			} else {
				$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Values (fkOperations,fkParameters,sValue) VALUES (?,?,?)";	# NOTE: without specifying the fkObjects, it will default to '0' upon creation of record
				$__sInfo['values'] = '[i] '.$_POST['idOperations'].', [i] '.$_POST['idParameters'].', [s] '.$_POST['sValue'];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('iis', $_POST['idOperations'], $_POST['idParameters'], $_POST['sValue']);
			}
			$stmt->execute();

			echo "<s><msg>The operation parameter value has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		# otherwise we need to update the associated parameter value
		} else {
			$__sInfo['error'] = "Failed to update an existing operation parameter value in the database.";
			if (is_numeric($_POST['sValue'])) {
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Values SET fkObjects=?,sValue='' WHERE id=?";
				$__sInfo['values'] = '[i] '.$_POST['sValue'].', [i] '.$assignment['id'];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('ii', $_POST['sValue'], $assignment['id']);
			} else {
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Values SET fkObjects=0,sValue=? WHERE id=?";
				$__sInfo['values'] = '[s] '.$_POST['sValue'].', [i] '.$assignment['id'];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('si', $_POST['sValue'], $assignment['id']);
			}
			$stmt->execute();

			echo "<s><msg>The operation parameter value has been updated successfully!</msg><data sValue=\"".safeXML($assignment['sValue'])."\" /></s>";
		}
		exit();
	}
	break;










    # --- INTERFACE TAB ---


    case 'styling':
	# Load the Styling associated with the Object
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "01\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }				# this is the Object id
		if (! validate($_POST['nTheme'],20,'0-9')) { exit(); }				# this is the Theme id
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "03\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated styles
		$__sInfo['error'] = "Failed to find the CSS styles associated with the selected theme in the database.";
		$__sInfo['command'] = "
			SELECT
				tblStyling.id,tblStyles.sName
			FROM
				".DB_PRFX."ModuleMaker_Styling tblStyling
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
			WHERE
				tblStyling.fkObjects=? AND tblStyling.bDisabled=0";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$Styles = $_LinkDB->prepare($__sInfo['command']);
		$Styles->bind_param('i', $_POST['id']);
		$Styles->execute();
		$Styles = $Styles->get_result();
#file_put_contents('debug.txt', "04\n", FILE_APPEND);

		# 2. Obtain any object specific styling
		$__sInfo['error'] = "Failed to obtain the object specific css for the requested module in the database.";
# UPDATED 2025/07/24 - added the ModuleMaker_Theming table
#		$__sInfo['command'] = "SELECT id,sName,sCSS FROM ".DB_PRFX."ModuleMaker_Styles WHERE fkThemes=1 AND bDisabled=0 AND bSpecific=1 AND sName=?";
		$__sInfo['command'] = "
			SELECT
				tblTheming.id,tblStyles.sName,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblTheming.fkStyles=tblStyles.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tblTheming.fkObjects=? AND tblStyles.bDisabled=0";
# UPDATED 2025/08/06
#				tblTheming.fkThemes=? AND tblTheming.bSpecific=1 AND tblTheming.bDisabled=0 AND tblStyles.sName=?";	# NOTE: the Objects id is used as the style name for object specific css
# UPDATED 2025/08/11
#				tblTheming.fkThemes=? AND tblTheming.fkObjects=? AND tblTheming.bDisabled=0";
# UPDATED 2025/08/28 - the bDisabled column is not used, so it was removed
#				tblTheming.fkThemes=? AND tblTheming.fkObjects=? AND tblTheming.bDisabled=0 AND tblStyles.bDisabled=0";
		$__sInfo['values'] = '[i] '.$_POST['nTheme'].', [s] '.$_POST['id'];
		$Specifics = $_LinkDB->prepare($__sInfo['command']);
		$Specifics->bind_param('is', $_POST['nTheme'], $_POST['id']);
		$Specifics->execute();
		$Specifics = $Specifics->get_result();
#file_put_contents('debug.txt', "05\n", FILE_APPEND);

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<styles>\n";
		while ($style = $Styles->fetch_assoc())
			{
#file_put_contents('debug.txt', "<style id=\"".$style['id']."\" sName=\"".$style['sName']."\" />\n", FILE_APPEND);
 echo "	<style id=\"".$style['id']."\" sName=\"".$style['sName']."\" />\n"; }
		if ($Specifics->num_rows > 0) {			# if there are OBJECT SPECIFIC saved themes, then...
			while ($specific = $Specifics->fetch_assoc())
				{ echo "	<specific id=\"".$specific['id']."\" sName=\"".$specific['sName']."\">".safeXML($specific['sCSS'])."</specific>\n"; }
		}
		echo "	</styles>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Add the Selected Styling
	} else if ($_POST['A'] == 'add') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idObjects'],20,'0-9')) { exit(); }
		if (! validate($_POST['idStyles'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. check if the submitted style is already associated with the object
		$__sInfo['error'] = "Failed to find the groups associated with the selected tab in the database.";
		$__sInfo['command'] = "SELECT id,bDisabled FROM ".DB_PRFX."ModuleMaker_Styling WHERE fkObjects=? AND fkStyles=?";
		$__sInfo['values'] = '[i] '.$_POST['idObjects'].', [i] '.$_POST['idStyles'];
		$Check = $_LinkDB->prepare($__sInfo['command']);
		$Check->bind_param('ii', $_POST['idObjects'], $_POST['idStyles']);
		$Check->execute();
		$Check = $Check->get_result();
		if ($Check->num_rows > 0) {			# if there are saved themes, then...
			$check = $Check->fetch_assoc();
			if ($check['bDisabled'] == '1') {
				echo "<f><msg>The selected style is already associated with the layout, but is disabled.</msg></f>";
				exit();
			}

			echo "<f><msg>The selected style is already associated with the layout.</msg></f>";
			exit();
		}

		# 2. if we've made it here, we can add the style to the object
		$__sInfo['error'] = "Failed to associate an existing CSS style record in the database.";
		$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Styling (fkObjects,fkStyles) VALUES (?,?)";
		$__sInfo['values'] = '[i] '.$_POST['idObjects'].', [i] '.$_POST['idStyles'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('ii', $_POST['idObjects'], $_POST['idStyles']);
		$stmt->execute();

		echo "<s><msg>The style has been added successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		exit();




	# "Delete" the Saved Styling for the object
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing CSS style in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Styling SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The styling has been deleted successfully!</msg></s>";
		exit();
	}
	break;




    case 'order':
	# Save the Operation Action
	if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['nOrder_ModuleMaker'],1000,'0-9,|')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$nIndex = 0;
		$nLines = explode('|', $_POST['nOrder_ModuleMaker']);				# split the submission by pipes '|'
		for ($i=0; $i<count($nLines); $i++) {						# for each line...
			$id = explode(',', $nLines[$i]);					# separate each object on that line
			for ($j=0; $j<count($id); $j++) {					# update each object with its line and index value
				$__sInfo['error'] = "Failed to update the object ordering values in the database.";
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Objects SET nLine=?,nIndex=? WHERE id=?";
				$__sInfo['values'] = '[i] '.$i.', [i] '.$nIndex.', [i] '.$id[$j];
				$stmt = $_LinkDB->prepare($__sInfo['command']);
				$stmt->bind_param('iii', $i, $nIndex, $id[$j]);
				$stmt->execute();

				$nIndex++;							# increase the index value for each loop
			}
		}

		echo "<s><msg>The object ordering has been updated successfully!</msg></s>";
	}
	break;




    case 'layout':
	# Load the Selected Object
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }
		if (! validate($_POST['fkTabs'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain all objects info within the selected group
		$__sInfo['error'] = "Failed to find the groups associated with the selected tab in the database.";
#		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND fkGroups=? AND nParent='0' ORDER BY nIndex ASC";
#		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Layout WHERE bDisabled=0 AND fkTabs=? ORDER BY nIndex ASC";
		$__sInfo['command'] = "
			SELECT
				tblLayout.id,tblGroups.sName
			FROM
				".DB_PRFX."ModuleMaker_Layout tblLayout
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Groups tblGroups ON tblLayout.fkGroups=tblGroups.id
			WHERE
				tblLayout.fkTabs=? AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0
			ORDER BY
				tblLayout.nIndex ASC";
		$__sInfo['values'] = '[i] '.$_POST['fkTabs'];
		$Groups = $_LinkDB->prepare($__sInfo['command']);
		$Groups->bind_param('i', $_POST['fkTabs']);
		$Groups->execute();
		$Groups = $Groups->get_result();


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	   <groups>\n";
		while ($group = $Groups->fetch_assoc())
			{ echo "		<group id=\"".$group['id']."\" sName=\"".$group['sName']."\" />\n"; }
		echo "	   </groups>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Add the Group to the Layout
	} else if ($_POST['A'] == 'add') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idTabs'],20,'0-9')) { exit(); }
		if (! validate($_POST['idGroups'],20,'0-9')) { exit(); }
		if (! validate($_POST['nIndex'],3,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. check if the submitted group is already a member of the tab
		$__sInfo['error'] = "Failed to find the groups associated with the selected tab in the database.";
		$__sInfo['command'] = "SELECT id,bDisabled FROM ".DB_PRFX."ModuleMaker_Layout WHERE fkTabs=? AND fkGroups=?";
		$__sInfo['values'] = '[i] '.$_POST['idTabs'].', [i] '.$_POST['idGroups'];
		$Check = $_LinkDB->prepare($__sInfo['command']);
		$Check->bind_param('ii', $_POST['idTabs'], $_POST['idGroups']);
		$Check->execute();
		$Check = $Check->get_result();
		if ($Check->num_rows > 0) {			# if there are saved themes, then...
			$check = $Check->fetch_assoc();
			if ($check['bDisabled'] == '1') {
				echo "<f><msg>The selected group is already a member of the layout, but is disabled.</msg></f>";
				exit();
			}

			echo "<f><msg>The selected group is already a member of the layout.</msg></f>";
			exit();
		}

		# 2. if we've made it here, we can add the group to the tab
		$__sInfo['error'] = "Failed to associate an existing group record in the database.";
		$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Layout (fkTabs,fkGroups,nIndex) VALUES (?,?,?)";
		$__sInfo['values'] = '[i] '.$_POST['idTabs'].', [i] '.$_POST['idGroups'].', [i] '.$_POST['nIndex'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('iii', $_POST['idTabs'], $_POST['idGroups'], $_POST['nIndex']);
		$stmt->execute();

		echo "<s><msg>The group has been added to the tab successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		exit();




	# "Delete" the Group from the Layout
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing group in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Layout SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The group has been deleted from the tab successfully!</msg></s>";
		exit();




	# Changes the Group Ordering in the Layout
	} else if ($_POST['A'] == 'order') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idLayout_ModuleMaker'],1000,'0-9,|')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$id = explode('|', $_POST['idLayout_ModuleMaker']);				# split the submission by pipes '|'
		for ($i=0; $i<count($id); $i++) {						# for each line...
			$__sInfo['error'] = "Failed to update the layout group ordering values in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Layout SET nIndex=? WHERE id=?";
			$__sInfo['values'] = '[i] '.$i.', [i] '.$id[$i];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('ii', $i, $id[$i]);
			$stmt->execute();
		}

		echo "<s><msg>The layout group ordering has been updated successfully!</msg></s>";
		exit();




	# Render the Objects in the Layout
	} else if ($_POST['A'] == 'render') {
#file_put_contents('debug.txt', "RL\n_POST:\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['idTabs'],20,'0-9')) { exit(); }
		if (! validate($_POST['idThemes'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }
#file_put_contents('debug.txt', "01\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to obtain the module name for the submitted tab in the database.";
//		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Modules WHERE fkModules=?";
		$__sInfo['command'] = "
			SELECT
				tblModules.id,tblModules.sName
			FROM
				".DB_PRFX."ModuleMaker_Modules tblModules
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Tabs tblTabs ON tblModules.id=tblTabs.fkModules
			WHERE
				tblTabs.id=?";
		$__sInfo['values'] = '[i] '.$_POST['idTabs'];
		$Module = $_LinkDB->prepare($__sInfo['command']);
		$Module->bind_param('i', $_POST['idTabs']);
		$Module->execute();
		$module = $Module->get_result()->fetch_assoc();
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		$sModule = str_replace(' ', '', $module['sName']);		# convert the module name into CamelCase
#file_put_contents('debug.txt', "03\n", FILE_APPEND);

		echo "<!doctype html>\n\n";
		echo "<html lang='en'>\n";
		echo "<head>\n";
		echo "	<title>Preview</title>\n";
		echo "	<meta http-equiv='Content-Type' content='text/html; charset=utf-8' />\n";
		echo "	<style>\n\n";
		echo ProcessCSS($sModule,$_POST['idThemes'],2,'project');
		echo ProcessCSS($sModule,$_POST['idThemes'],2,'module');
		echo "	</style>\n";
		echo "</head>\n";
		echo "<body>\n\n\n";
		echo "	<h1 id='h1Title_".$sModule."'>".$module['sName']."</h1>\n\n";
		echo "	<ul id='ulButtons_".$sModule."' class='Buttons'>\n";
		echo ProcessHTML($sModule,'',$_POST['idTabs'],0,'buttons');
		echo "	</ul>\n\n\n";
		echo ProcessHTML($sModule,'Render',$_POST['idTabs'],0,'tab');		# NOTE: we provide a fake name of the 'sTab' parameter here since this is just a rendering and NOT functional
		echo "</body>\n";
		echo "</html>\n";
#file_put_contents('debug.txt', "04\n", FILE_APPEND);
		exit();




# DEPRECATED 2025/09/05 - the below is deprecated code since it was moved to a function

		$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
# UPDATED 2025/08/09
#		$__sInfo['command'] = "SELECT id,sName,sCSS FROM ".DB_PRFX."ModuleMaker_Styles WHERE fkThemes=1 AND bDisabled=0";
#		$__sInfo['values'] = 'None';
#		$Styles = $_LinkDB->query($__sInfo['command']);
		$__sInfo['command'] = "
			SELECT
				tblTheming.id,tblStyles.sName,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblTheming.fkStyles=tblStyles.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tblTheming.fkStyles<>0 AND tblTheming.fkObjects=0 AND tblStyles.bDisabled=0";
# UPDATED 2025/08/11
#				tblTheming.fkThemes=? AND tblTheming.fkStyles<>0 AND tblTheming.fkObjects=0 AND tblTheming.bDisabled=0";
# UPDATED 2025/08/28 - the bDisabled column is not used, so it was removed
#				tblTheming.fkThemes=? AND tblTheming.fkStyles<>0 AND tblTheming.fkObjects=0 AND tblTheming.bDisabled=0 AND tblStyles.bDisabled=0";
		$__sInfo['values'] = '[i] '.$_POST['idThemes'];
		$Styles = $_LinkDB->prepare($__sInfo['command']);
		$Styles->bind_param('i', $_POST['idThemes']);
		$Styles->execute();
		$Styles = $Styles->get_result();
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# 2. Obtain any object specific css
		# https://stackoverflow.com/questions/8532283/mysql-numbers-in-varchar-columns-query-issue
		$__sInfo['error'] = "Failed to obtain the object specific css for the requested module in the database.";
# UPDATED 2025/08/09
#		$__sInfo['command'] = "
#			SELECT
#				tblStyles.id,CAST(tblStyles.sName AS SIGNED) AS fkObjects,tblObjects.sName,tblStyles.sCSS
#			FROM
#				".DB_PRFX."ModuleMaker_Styles tblStyles
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblStyles.sName=tblObjects.id
#			WHERE
#				tblStyles.fkThemes=1 AND tblStyles.bDisabled=0 AND tblStyles.bSpecific=1";
#		$__sInfo['values'] = 'None';
#		$Specifics = $_LinkDB->query($__sInfo['command']);
		$__sInfo['command'] = "
			SELECT
				tblTheming.id,tblObjects.sName,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblTheming.fkObjects=tblObjects.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tblTheming.fkStyles=0 AND tblTheming.fkObjects<>0 AND tblObjects.bDisabled=0";
# UPDATED 2025/08/11
#				tblTheming.fkThemes=? AND tblTheming.fkStyles=0 AND tblTheming.fkObjects<>0 AND tblTheming.bDisabled=0";
# UPDATED 2025/08/28 - the bDisabled column is not used, so it was removed
#				tblTheming.fkThemes=? AND tblTheming.fkStyles=0 AND tblTheming.fkObjects<>0 AND tblTheming.bDisabled=0 AND tblObjects.bDisabled=0";
		$__sInfo['values'] = '[i] '.$_POST['idThemes'];
		$Specifics = $_LinkDB->prepare($__sInfo['command']);
		$Specifics->bind_param('i', $_POST['idThemes']);
		$Specifics->execute();
		$Specifics = $Specifics->get_result();

		# https://stackoverflow.com/questions/74193905/how-to-bring-different-values-from-results-column-into-single-row-by-value-from
		$__sInfo['error'] = "Failed to obtain objects to render for the requested tab in the database.";
# UPDATED 2025/05/05
#		$__sInfo['command'] = "
#			SELECT
#				tblObjects.*,tblGroups.sName AS sGroup,GROUP_CONCAT(tblStyles.sName SEPARATOR ' ') AS sClasses
#			FROM
#				".DB_PRFX."ModuleMaker_Layout tblLayout
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Groups tblGroups ON tblLayout.fkGroups=tblGroups.id
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblGroups.id=tblObjects.fkGroups
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Styling tblStyling ON tblObjects.id=tblStyling.fkObjects
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
#			WHERE
#				tblLayout.fkTabs=? AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0 AND tblObjects.bDisabled=0 AND tblStyling.bDisabled=0 AND tblStyles.fkThemes=1
#			GROUP BY
#				tblObjects.sName
#			ORDER BY
#				tblLayout.nIndex ASC,tblObjects.nLine ASC,tblObjects.nIndex ASC";
		$__sInfo['command'] = "
			SELECT
				tblObjects.*,tblGroups.sName AS sGroup,IFNULL(GROUP_CONCAT(tblStyles.sName SEPARATOR ' '),'') AS sClasses
			FROM
				".DB_PRFX."ModuleMaker_Layout tblLayout
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Groups tblGroups ON tblLayout.fkGroups=tblGroups.id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblGroups.id=tblObjects.fkGroups
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styling tblStyling ON tblObjects.id=tblStyling.fkObjects
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
			WHERE
				tblLayout.fkTabs=? AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0 AND tblObjects.bDisabled=0 AND tblObjects.nParent=0 AND (tblObjects.sVisibility='a' OR tblObjects.sVisibility='b') AND (IFNULL(tblStyling.bDisabled,0)=0)
			GROUP BY
				tblObjects.sName
			ORDER BY
				tblLayout.nIndex ASC,tblObjects.nLine ASC,tblObjects.nIndex ASC";
# UPDATED 2025/08/09
#			WHERE
#				tblLayout.fkTabs=? AND tblLayout.bDisabled=0 AND tblGroups.bDisabled=0 AND tblObjects.bDisabled=0 AND tblObjects.nParent=0 AND (tblObjects.sVisibility='a' OR tblObjects.sVisibility='b') AND (IFNULL(tblStyling.bDisabled,0)=0) AND (IFNULL(tblStyles.fkThemes,1)=1)
		$__sInfo['values'] = '[i] '.$_POST['idTabs'];
		$Objects = $_LinkDB->prepare($__sInfo['command']);
		$Objects->bind_param('i', $_POST['idTabs']);
		$Objects->execute();
		$Objects = $Objects->get_result();
#file_put_contents('debug.txt', "03\n", FILE_APPEND);

		$sGroup = '';

		# now write the XML to the clients browser
		$XML =	"<s>\n" .
			"   <xml>\n" .
			"	<module id='".$module['id']."' sName=\"".$module['sName']."\" />\n" .
			"	<styles>\n";
#file_put_contents('debug.txt', "04\n", FILE_APPEND);
		if ($Styles->num_rows > 0) {			# if there are saved themes, then...
			while ($style = $Styles->fetch_assoc())
				{ $XML .= "		<style id=\"".$style['id']."\" sName=\"".$style['sName']."\">".safeXML($style['sCSS'])."</style>\n"; }
		}
		if ($Specifics->num_rows > 0) {			# if there are OBJECT SPECIFIC saved themes, then...
			while ($specific = $Specifics->fetch_assoc())
				{ $XML .= "		<style id=\"".$specific['id']."\" sName=\"#".$specific['sName']."_".str_replace(' ', '', $module['sName'])."\">".safeXML($specific['sCSS'])."</style>\n"; }
		}

#file_put_contents('debug.txt', "05\n", FILE_APPEND);
		$XML .=	"	</styles>\n";
		while ($object = $Objects->fetch_assoc()) {
#file_put_contents('debug.txt', "i01\n", FILE_APPEND);
			if ($sGroup != $object['sGroup']) {
				if ($sGroup != '') { $XML .= "	</group>\n"; }			# if we ARE adding a second+ group, then we need to terminate the previous one
				$XML .= "	<group sName=\"".$object['sGroup']."\">\n";	# now start the first/new group
				$sGroup = $object['sGroup'];					# store the iterated group so we know when we iterate to a new one
			}
#file_put_contents('debug.txt', "i02\n", FILE_APPEND);

# VER2 - update the SQL call above to incorporate the one below
			// https://stackoverflow.com/questions/27984786/how-can-i-use-ifnull-in-where-clause
			$__sInfo['error'] = "Failed to obtain child objects for the iterated parent in the database.";
# UPDATED /05/05/2025
#			$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=0 AND nParent=".$object['id'];
			$__sInfo['command'] = "
				SELECT
					tblObjects.*,IFNULL(GROUP_CONCAT(tblStyles.sName SEPARATOR ' '),'') AS sClasses
				FROM
					".DB_PRFX."ModuleMaker_Objects tblObjects
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Styling tblStyling ON tblObjects.id=tblStyling.fkObjects
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
				WHERE
					tblObjects.nParent=".$object['id']." AND tblObjects.bDisabled=0 AND (IFNULL(tblStyling.bDisabled,0)=0)
				GROUP BY
					tblObjects.sName
				ORDER BY
					tblObjects.nIndex ASC";
# UPDATED 2025/08/09
#				WHERE
#					tblObjects.nParent=".$object['id']." AND tblObjects.bDisabled=0 AND (IFNULL(tblStyling.bDisabled,0)=0) AND (IFNULL(tblStyles.fkThemes,1)=1)
			$__sInfo['values'] = 'None';
			$Children = $_LinkDB->query($__sInfo['command']);

#file_put_contents('debug.txt', "i03\n", FILE_APPEND);

// LEFT OFF - update the below sLanguage value to be dynamic based on the languages selected on the dashboard
			$__sInfo['error'] = "Failed to obtain languages for the iterated object in the database.";
			$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=".$object['id']." AND sLanguage='en'";
			$__sInfo['values'] = 'None';
			$Languages = $_LinkDB->query($__sInfo['command']);
			if ($Languages->num_rows > 0) {			# if there are saved languages, then...
				$language = $Languages->fetch_assoc();
			} else {
				$language['sPlaceholder'] = '';
				$language['sLabel'] = '';
				$language['sTooltip'] = '';
			}

			$__sInfo['error'] = "Failed to obtain javascript for the iterated object in the database.";
			$__sInfo['command'] = "
				SELECT
					tblActions.id,tblActions.sName,tblCode.sCode
				FROM
					".DB_PRFX."ModuleMaker_Actions tblActions
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblActions.fkCode_EventJS=tblCode.id
				WHERE
					tblActions.bDisabled=0 AND tblActions.fkObjects=".$object['id']." AND tblActions.fkCode_EventJS<>0";
			$__sInfo['values'] = 'None';
			$Code = $_LinkDB->query($__sInfo['command']);

			$XML .= "		<object id=\"".$object['id']."\" sName=\"".$object['sName']."\" sVisibility=\"".$object['sVisibility']."\" sType=\"".$object['sType']."\" sValue=\"".$object['sValue']."\" nMaxLength=\"".$object['nMaxLength']."\" sValidate=\"".safeXML($object['sValidate'])."\" sTag=\"".$object['sTag']."\" sPlaceholder=\"".$language['sPlaceholder']."\" sLabel=\"".$language['sLabel']."\" sTooltip=\"".$language['sTooltip']."\" sClasses=\"".$object['sClasses']."\" nLine=\"".$object['nLine']."\">\n";
			if ($Code->num_rows > 0) {			# if there is saved javascript for the object, then...
				while ($code = $Code->fetch_assoc()) {
					if (substr($code['sName'],0,2) != 'on') { continue; }
					$XML .= "			<javascript sName='".$code['sName']."' bParent='true'>".safeXML($code['sCode'])."</javascript>\n";
				}
			}
			if ($Children->num_rows > 0) {			# if there are children to the object, then...
				while ($child = $Children->fetch_assoc()) {
// LEFT OFF - update the below sLanguage value to be dynamic based on the languages selected on the dashboard
					$__sInfo['error'] = "Failed to obtain languages for the iterated child object in the database.";
					$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Languages WHERE bDisabled=0 AND fkObjects=".$child['id']." AND sLanguage='en'";
					$__sInfo['values'] = 'None';
					$Langs = $_LinkDB->query($__sInfo['command']);
					if ($Langs->num_rows > 0) {			# if there are saved languages, then...
						$lang = $Langs->fetch_assoc();
					} else {
						$lang['sPlaceholder'] = '';
						$lang['sLabel'] = '';
						$lang['sTooltip'] = '';
					}

					$__sInfo['error'] = "Failed to obtain javascript for the iterated child object in the database.";
					$__sInfo['command'] = "
						SELECT
							tblActions.id,tblActions.sName,tblCode.sCode
						FROM
							".DB_PRFX."ModuleMaker_Actions tblActions
						LEFT JOIN
							".DB_PRFX."ModuleMaker_Code tblCode ON tblActions.fkCode_EventJS=tblCode.id
						WHERE
							tblActions.bDisabled=0 AND tblActions.fkObjects=".$child['id']." AND tblActions.fkCode_EventJS<>0";
					$__sInfo['values'] = 'None';
					$Code = $_LinkDB->query($__sInfo['command']);

					$XML .= "			<child id=\"".$child['id']."\" sName=\"".$child['sName']."\" sValue=\"".$child['sValue']."\" sTag=\"".$child['sTag']."\" sLabel=\"".$lang['sLabel']."\" sTooltip=\"".$lang['sTooltip']."\" sClasses=\"".$child['sClasses']."\">\n";
					if ($Code->num_rows > 0) {			# if there is saved javascript for the object, then...
						while ($code = $Code->fetch_assoc()) {
							if (substr($code['sName'],0,2) != 'on') { continue; }
							$XML .= "				<javascript sName='".$code['sName']."' bParent='false'>".safeXML($code['sCode'])."</javascript>\n";
						}
					}
					$XML .= "			</child>\n";
				}
			}
			$XML .= "		</object>\n";
#file_put_contents('debug.txt', "i04\n", FILE_APPEND);
		}
#file_put_contents('debug.txt', "06\n", FILE_APPEND);
		if ($sGroup != '') { $XML .= "	</group>\n"; }					# if we have at least ONE group, then we need to terminate it after the 'while' loop has executed
		$XML .=	"   </xml>\n" .
			"</s>";
#file_put_contents('debug.txt', "07\n", FILE_APPEND);

#file_put_contents('debug.txt', $XML."\n", FILE_APPEND);
		echo $XML;
#echo "<s><msg>DEBUG: success!</msg></s>";
		exit();
	}
	break;










    # --- THEMES TAB ---


    case 'themes':
	# Load the Saved Themes
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated styles
		$__sInfo['error'] = "Failed to find the saved project themes in the database.";
		$__sInfo['command'] = "SELECT * FROM ".DB_PRFX."ModuleMaker_Themes WHERE sName<>'default' AND bDisabled=0";
		$__sInfo['values'] = 'None';
		$Themes = $_LinkDB->query($__sInfo['command']);

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<themes>\n";
		if ($Themes->num_rows > 0) {			# if there are saved themes, then...
			while ($theme = $Themes->fetch_assoc())
				{ echo "	   <theme id=\"".$theme['id']."\" sName=\"".$theme['sName']."\" />\n"; }
		}
		echo "	</themes>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'theme':
	# Load the Selected Theme Styles
	if ($_POST['A'] == 'load') {
		# see Load>Objects




	# Save the New Theme
	} else if ($_POST['A'] == 'save') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9+')) { exit(); }
		if (! validate($_POST['sName'],32,'a-zA-Z0-9 _\-')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		if ($_POST['id'] == '+') {							# we have a CREATE condition
			$__sInfo['error'] = "Failed to create a new theme record in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Themes (sName) VALUES (?)";
			$__sInfo['values'] = '[s] '.$_POST['sName'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('s', $_POST['sName']);
			$stmt->execute();

			echo "<s><msg>The theme has been created successfully!</msg><data id='".$stmt->insert_id."' /></s>";
		} else {									# we have an UPDATE condition
			$__sInfo['error'] = "Failed to update an existing theme record in the database.";
			$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Themes SET sName=? WHERE id=?";
			$__sInfo['values'] = '[s] '.$_POST['sName'].', [i] '.$_POST['id'];
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('si', $_POST['sName'], $_POST['id']);
			$stmt->execute();

			echo "<s><msg>The theme has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Theme
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing CSS style in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Themes SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The theme has been deleted successfully!</msg></s>";
		exit();
	}









    case 'styles':
	# Load all the Saved Styles for the theme
	if ($_POST['A'] == 'load') {
#file_put_contents('debug.txt', "LS\n_POST:\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }				# this is the Theme id

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated styles
		$__sInfo['error'] = "Failed to find the CSS styles associated with the selected theme in the database.";
# UPDATED 2025/07/24 - added the ModuleMaker_Theming table
#		$__sInfo['command'] = "
#			SELECT
#				tblStyles.*
#			FROM
#				".DB_PRFX."ModuleMaker_Themes tblThemes
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblThemes.id=tblStyles.fkThemes
#			WHERE
#				tblThemes.id=?";
# UPDATED 2025/07/24 - this needs to load the Theming id instead of the Styles id
#		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Styles";
# UPDATED 2025/08/25 - this MUST use the Styles.id instead of Theming.id
#		$__sInfo['command'] = "
#			SELECT
#				tblTheming.id AS idTheming,tblStyles.id AS idStyles,tblStyles.sName
#			FROM
#				".DB_PRFX."ModuleMaker_Theming tblTheming
#			LEFT JOIN
#				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblTheming.fkStyles=tblStyles.id
#			WHERE
#				tblTheming.fkThemes=? AND tblTheming.fkObjects=0 AND tblTheming.bDisabled=0 AND tblStyles.bDisabled=0";
	# UPDATED 2025/08/28
	#	$__sInfo['command'] = "
	#		SELECT
	#			tblStyles.id,tblStyles.sName
	#		FROM
	#			".DB_PRFX."ModuleMaker_Styles tblStyles
	#		LEFT JOIN
	#			".DB_PRFX."ModuleMaker_Theming tblTheming ON tblStyles.id=tblTheming.fkStyles
	#		WHERE
	#			tblStyles.bDisabled=0 AND tblTheming.bDisabled=0 AND tblTheming.fkObjects=0 AND tblTheming.fkThemes=?";
# UPDATED 2025/08/06
#				tblTheming.fkThemes=? AND tblTheming.bSpecific=0 AND tblTheming.bDisabled=0";
# UPDATED 2025/08/11
#				tblTheming.fkThemes=? AND tblTheming.fkObjects=0 AND tblTheming.bDisabled=0";
	#	$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
	#	$Styles = $_LinkDB->prepare($__sInfo['command']);
	#	$Styles->bind_param('i', $_POST['id']);
		# the top SELECT obtains all the pre-defined styles that have values for the selected theme
		# UNION
		# the bottom SELECT obtains ALL of the custom styles and determines if there are values for the theme by assigning true/false values for 'sTag'

		$__sInfo['command'] = "
			SELECT
				tblStyles.id,tblStyles.sName,'true' AS sTag
			FROM
				".DB_PRFX."ModuleMaker_Styles tblStyles
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Theming tblTheming ON tblStyles.id=tblTheming.fkStyles
			WHERE
				tblStyles.bDisabled=0 AND tblTheming.fkObjects=0 AND tblTheming.fkThemes=? AND SUBSTR(tblStyles.sName,1,1)<>'.'
			UNION
			SELECT id,sName,IF(GROUP_CONCAT(sTag separator '')='', 'false', 'true') FROM
			(
				SELECT
					tblStyles.id,tblStyles.sName,IF(tblTheming.fkThemes=?, 'true', '') AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Styles tblStyles
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Theming tblTheming ON tblStyles.id=tblTheming.fkStyles
				WHERE
					tblStyles.bDisabled=0 AND SUBSTR(tblStyles.sName,1,1)='.'
			) tblCustom
			GROUP BY
				sName";
		$__sInfo['values'] = '[i] '.$_POST['id'].', [i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$Styles = $_LinkDB->prepare($__sInfo['command']);
		$Styles->bind_param('ii', $_POST['id'], $_POST['id']);
		$Styles->execute();
		$Styles = $Styles->get_result();

		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		echo "	<styles>\n";
		while ($style = $Styles->fetch_assoc()) {
# REMOVED 2025/08/08 - this is no longer applicable
#			if (is_numeric($style['sName'])) { continue; }			# skip any OBJECT SPECIFIC styles (since these only get loaded when directly accessed in the UI)
# REMOVED 2025/08/25 - every style MUST use the Styles.id
#			if (substr($style['sName'],0,1) != '.') {			# if this is NOT a custom style, then use the Theming row id
#file_put_contents('debug.txt', "<style id=\"".$style['idTheming']."\" sName=\"".$style['sName']."\" />\n", FILE_APPEND);
#				echo "	   <style id=\"".$style['idTheming']."\" sName=\"".$style['sName']."\" />\n";
#			} else {							# otherwise use the Styles row id
#file_put_contents('debug.txt', "<style id=\"".$style['idStyles']."\" sName=\"".$style['sName']."\" />\n", FILE_APPEND);
#				echo "	   <style id=\"".$style['idStyles']."\" sName=\"".$style['sName']."\" />\n";
#			}
#file_put_contents('debug.txt', "<style id=\"".$style['id']."\" sName=\"".$style['sName']."\" />\n", FILE_APPEND);
# UPDATED 2025/08/28
#				echo "	   <style id=\"".$style['id']."\" sName=\"".$style['sName']."\" />\n";
				echo "	   <style id=\"".$style['id']."\" sName=\"".$style['sName']."\" sTag='".$style['sTag']."' />\n";
		}
		echo "	</styles>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();
	}
	break;




    case 'style':
	# Load the Saved Style
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }				# this is the Object or Style id (in the Theming table)
# UPDATED 2025/08/06
#		if (! validate($_POST['bSpecific'],1,'{1|0}')) {exit();}
		if (! validate($_POST['sTable'],7,'{Objects|Styles}')) {exit();}
		if (! validate($_POST['nTheme'],20,'0-9')) { exit(); }				# this is the Theme id
		if (! validate($_POST['bCustom'],7,'{true|false}')) {exit();}

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the associated styles
		$__sInfo['error'] = "Failed to find the CSS styles associated with the selected theme in the database.";
# UPDATED 2025/07/24 - added the ModuleMaker_Theming table
#		$__sInfo['command'] = "SELECT id,sName,sCSS FROM ".DB_PRFX."ModuleMaker_Styles WHERE id=?";
# UPDATED 2025/08/06
#		if ($_POST['bSpecific']) {
#			$__sInfo['command'] = "SELECT id,sCode AS sCSS FROM ".DB_PRFX."ModuleMaker_Code WHERE id=?";
	# UPDATED 2025/08/06
	#	if ($_POST['sTable'] == 'Objects') {
	#		$__sInfo['command'] = "
	#			SELECT
	#				tblObjects.id,tblCode.sCode AS sCSS
	#			FROM
	#				".DB_PRFX."ModuleMaker_Theming tblTheming
	#			LEFT JOIN
	#				".DB_PRFX."ModuleMaker_Objects tblObjects ON tblTheming.fkObjects=tblObjects.id
	#			LEFT JOIN
	#				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
	#			WHERE
	#				tblObjects.id=?";
	#	} else {
# UPDATED 2025/08/06
#			$__sInfo['command'] = "
#				SELECT
#					tblTheming.id,tblStyles.sName,tblCode.sCode AS sCSS
	#		$__sInfo['command'] = "
	#			SELECT
	#				tblTheming.id,tblCode.sCode AS sCSS
	#			FROM
	#				".DB_PRFX."ModuleMaker_Theming tblTheming
	#			LEFT JOIN
	#				".DB_PRFX."ModuleMaker_Styles tblStyles ON tblTheming.fkStyles=tblStyles.id
	#			LEFT JOIN
	#				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
	#			WHERE
	#				tblTheming.id=?";
	#	}

// UPDATED 2025/08/14 - to include Styles table for custom styles
//		$sTable = ($_POST['sTable'] == 'Objects') ? 'Objects' : 'Theming';
# REMOVED 2025/08/26
#		if ($_POST['sTable'] == 'Objects') { $sTable = 'Objects'; }
#		else if ($_POST['sTable'] == 'Styles' && $_POST['bCustom']) { $sTable = 'Styles'; }
// REMOVED 2025/08/25
//		else { $sTable = 'Theming'; }
		$__sInfo['command'] = "
			SELECT
				tbl".$_POST['sTable'].".id,tblCode.sCode AS sCSS
			FROM
				".DB_PRFX."ModuleMaker_Theming tblTheming
			LEFT JOIN
				".DB_PRFX."ModuleMaker_".$_POST['sTable']." tbl".$_POST['sTable']." ON tblTheming.fk".$_POST['sTable']."=tbl".$_POST['sTable'].".id
			LEFT JOIN
				".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
			WHERE
				tblTheming.fkThemes=? AND tbl".$_POST['sTable'].".id=?";
# UPDATED 2025/08/26
#				tbl".$sTable.".id,tblCode.sCode AS sCSS
#				tblTheming.fkThemes=? AND tbl".$sTable.".id=?";
		$__sInfo['values'] = '[i] '.$_POST['nTheme'].', [i] '.$_POST['id'];
		$Styles = $_LinkDB->prepare($__sInfo['command']);
		$Styles->bind_param('ii', $_POST['nTheme'], $_POST['id']);
		$Styles->execute();
# UPDATED 2025/08/08
#		$style = $Styles->get_result()->fetch_assoc();
		$Styles = $Styles->get_result();

		# now write the XML to the clients browser
		if ($Styles->num_rows == 0) {							# if there is NOT a saved record, then report a blank success
#file_put_contents('debug.txt', "no style found\n", FILE_APPEND);
			echo "<s>\n";
			echo "   <xml>\n";
			echo "	<style id='0' />\n";
			echo "   </xml>\n";
			echo "</s>";
			exit();
		}

		$style = $Styles->fetch_assoc();

		echo "<s>\n";
		echo "   <xml>\n";
# UPDATED 2025/08/05 - can only relay common values
#file_put_contents('debug.txt', "<style id=\"".$style['id']."\" sName=\"".$style['sName']."\">".safeXML($style['sCSS'])."</style>\n", FILE_APPEND);
#		echo "	<style id=\"".$style['id']."\" sName=\"".$style['sName']."\">".safeXML($style['sCSS'])."</style>\n";
#file_put_contents('debug.txt', "<style id=\"".$style['id']."\">".safeXML($style['sCSS'])."</style>\n", FILE_APPEND);
		echo "	<style id=\"".$style['id']."\">".safeXML($style['sCSS'])."</style>\n";
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Save the Selected Style
	} else if ($_POST['A'] == 'save') {
#file_put_contents('debug.txt', "SAVING STYLE\n".print_r($_POST, true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (is_numeric($_POST['id']) && $_POST['id'] != '0')				# if this value is an existing database row id (OBJECT SPECIFIC), then...
			{ if (! validate($_POST['id'],20,'0-9')) {exit();} }
		else										# otherwise it's a predefined/custom style, so...
			{ if (! validate($_POST['id'],32,'')) {exit();} }
# UPDATED 2025/08/06
#		if (! validate($_POST['bSpecific'],1,'{1|0}')) {exit();}
#		if (! validate($_POST['idObjects5_ModuleMaker'],20,'0-9')) {exit();}		# only used if 'OBJECT SPECIFIC' is passed (indicated via a blank 'id' value)
		if (! validate($_POST['sTable'],7,'{Objects|Styles}')) {exit();}
		if (! validate($_POST['idThemes_ModuleMaker'],20,'0-9')) { exit(); }
		if (! validate($_POST['bValidateStyle'],5,'{true|false}')) {exit();}
#file_put_contents('debug.txt', "bValidateStyle |".print_r($_POST['bValidateStyle'], true)."|\n", FILE_APPEND);
		if ($_POST['bValidateStyle']) {
#file_put_contents('debug.txt', "validating\n", FILE_APPEND);
			if (! validate($_POST['sStyles_ModuleMaker'],24,'a-zA-Z0-9')) { exit(); }
			if (! validate($_POST['sName'],24,'a-zA-Z0-9')) {exit();}
		}
		if (! validate($_POST['sCSS_ModuleMaker'],3000,'')) { exit(); }
		if (! validate($_POST['bCustom'],5,'{true|false}')) {exit();}

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$sName = ($_POST['bCustom'] ? '.' : '') . $_POST['sName'];

		# 1. check if the submitted style is already associated with the object
		#    NOTE: we have to check in both html and the database since both locations will have the complete list of style names (seeing as how the html side may have DB row ID's for the <option> value for saved styles)
		$__sInfo['error'] = "Failed to find the styles in the database.";
		$__sInfo['command'] = "SELECT id,bDisabled FROM ".DB_PRFX."ModuleMaker_Styles WHERE sName=? OR sName=?";	# check for both non-preceeding '.' (e.g. Background) and preceeding '.' (e.g. .CustomStyle)
		$__sInfo['values'] = '[s] '.$_POST['sName'].',[s] '.$sName;
		$Check = $_LinkDB->prepare($__sInfo['command']);
		$Check->bind_param('ss', $_POST['sName'], $sName);
		$Check->execute();
		$Check = $Check->get_result();
		if ($Check->num_rows > 0) {			# if there are saved themes, then...
			$check = $Check->fetch_assoc();
			if ($check['bDisabled'] == '1') {
				echo "<f><msg>A style with that name already exists, but is disabled.</msg></f>";
				exit();
			}

			echo "<f><msg>A style with that name already exists.</msg></f>";
			exit();
		}

# REMOVED 2025/08/06
#		$bSpecific = 0;
		if ($_POST['id'] == '+') {							# we have a CREATE condition using the "New..." option for a new custom style
#file_put_contents('debug.txt', "BRAND NEW\n", FILE_APPEND);
			$sAction = '+';
			$sStyle = '+';
# MOVED 2025/09/04 - moved above
#			$sName = '.'.$_POST['sName'];
			#$idDBRecord = ?;							# this gets defined below
# REMOVED 2025/08/06 - this is no longer handled this way
#		} else if ($_POST['id'] == '') {						# we have a UPDATE condition using an 'OBJECT SPECIFIC' style
#			$sName = $_POST['idObjects5_ModuleMaker'];
#			$bSpecific = 1;
	# REMOVED 2025/08/26
	#	} else if (! is_numeric($_POST['id'])) {					# we have a CREATE condition using an unsaved pre-defined style
	#		$sAction = '+';
	#		$sStyle = '+';
	#		$sName = $_POST['id'];
	#		#$idDBRecord = ?;							# this gets defined below
		} else {									# we have been passed a SAVED css style -OR- an (UN)SAVED object specific
# UPDATED 2025/08/12
#			$sTable = ($_POST['sTable'] == 'Objects') ? 'Objects' : 'Theming';
# REMOVED 2025/08/26
#			$sTable = ($_POST['sTable'] == 'Objects') ? 'Objects' : 'Styles';
# REMOVED 2025/08/14
#			$sPrefix = ($_POST['bCustom']) ? 'id' : 'fk';				# if we're editing a custom style, then we need to lookup tblTheming.id, otherwise we need tblTheming.fk{Objects|Styles}
#			if ($_POST['bCustom']) { $sTable = ''; }				# possibly blank out this value to accomplish the above comment

			if (! is_numeric($_POST['id'])) {					# we have a CREATE condition using an UNSAVED pre-defined style
#file_put_contents('debug.txt', "NON-NUMERIC\n", FILE_APPEND);
				$sAction = '+';
			} else {								# otherwise we have a CREATE/UPDATE condition for an object specific css style -OR- an UPDATED condition for a SAVED (custom) css style
#file_put_contents('debug.txt', "CHECKING |".$_POST['sTable']."|\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to find the associated theming record for the CSS style in the database.";
				$__sInfo['command'] = "
					SELECT
						tbl".$_POST['sTable'].".sName,tblTheming.fkStyles AS idStyles,tblTheming.fkObjects AS idObjects,tblCode.id AS idCode
					FROM
						".DB_PRFX."ModuleMaker_Theming tblTheming
					LEFT JOIN
						".DB_PRFX."ModuleMaker_".$_POST['sTable']." tbl".$_POST['sTable']." ON tblTheming.fk".$_POST['sTable']."=tbl".$_POST['sTable'].".id
					LEFT JOIN
						".DB_PRFX."ModuleMaker_Code tblCode ON tblTheming.fkCode=tblCode.id
					WHERE
						tblTheming.fkThemes=? AND tblTheming.fk".$_POST['sTable']."=?";
# UPDATED 2025/08/12
#						tbl".$sTable.".id AS id".$sTable.",tblCode.id AS idCode
#						tbl".$sTable.".id=?";
# UPDATED 2025/08/14
#						tblTheming.fkThemes=? AND tblTheming.".$sPrefix.$sTable."=?";
# UPDATED 2025/08/26
#						tblTheming.fkThemes=? AND tbl".$sTable.".id=?";
# UPDATED 2025/08/28 - the bDisabled column is not used, so it was removed
#						tblTheming.fkThemes=? AND tblTheming.fk".$_POST['sTable']."=? AND tblTheming.bDisabled=0";
#				$__sInfo['values'] = '[i] '.$_POST['id'];
				$__sInfo['values'] = '[i] '.$_POST['idThemes_ModuleMaker'].', [i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$Theming = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/08/12
#				$Theming->bind_param('i', $_POST['id']);
				$Theming->bind_param('ii', $_POST['idThemes_ModuleMaker'], $_POST['id']);
				$Theming->execute();
				$Theming = $Theming->get_result();

				if ($Theming->num_rows == 0) {						# if this is an UNSAVED submission, then...
#file_put_contents('debug.txt', "top\n", FILE_APPEND);

					$sAction = '+';
# UPDATED 2025/08/26
#					$sStyle = (! is_numeric($_POST['id']) ? '+' : 'u';							# this is no longer valid >>>>		NOTE: this won't get used because we're dealing with an object
					#$sStyle = '?';							# this gets defined in the following 'if' block
				} else {								# otherwise this is a SAVED record, so...
#file_put_contents('debug.txt', "btm\n", FILE_APPEND);
					$theming = $Theming->fetch_assoc();
					$idDBRecord = $_POST['id'];

					$sAction = 'u';
					$sStyle = 'u';
# UPDATED 2025/08/26 - merged with the below line
#				if ($_POST['sStyles_ModuleMaker'] != '') { $_POST['sStyles_ModuleMaker'] = '.'.$_POST['sStyles_ModuleMaker']; }	# if we're updating the custom styles' name, then preceed it with a period
				}
			}
#if ($_POST['bCustom']) { file_put_contents('debug.txt', "bCustom is seen as TRUE!\n", FILE_APPEND); }				# left off - this is NOT being seen correctly
#else if (! $_POST['bCustom']) { file_put_contents('debug.txt', "bCustom is seen as FALSE...\n", FILE_APPEND); }
#else { file_put_contents('debug.txt', "bCustom is seen as the wrong value!!!!!!\n", FILE_APPEND); }
# UPDATED 2025/08/26 - merged with the above line
#			$sName = ($_POST['sStyles_ModuleMaker'] != '' ? '.' : '') . $_POST['sName'];
# MOVED 2025/09/04 - moved above
#			$sName = ($_POST['bCustom'] ? '.' : '') . $_POST['sName'];

# REMOVED 2025/08/26
#			if ($_POST['sTable'] == 'Styles') {
			if ($_POST['sTable'] == 'Objects') {
#file_put_contents('debug.txt', "   object\n", FILE_APPEND);
				$idDBRecord = $_POST['id'];
# UPDATED 2026/08/27 - this was causing an error with $Theming in certain circumstances
#			} else if ($_POST['sTable'] == 'Styles' && $Theming->num_rows == 0) {		# if this is an UNSAVED (custom) css style submission, then...
			} else if ($_POST['sTable'] == 'Styles' && $sAction == '+') {			# if this is an UNSAVED (custom) css style submission, then...
#file_put_contents('debug.txt', "   no existing theming record\n", FILE_APPEND);
				# check that we don't already have the style defined from another theme (so we don't end up with multiple of the same style in the table)
				$__sInfo['error'] = "Failed to find an existing requested CSS style in the database.";
				$__sInfo['command'] = "SELECT id FROM ".DB_PRFX."ModuleMaker_Styles WHERE sName=?";
				$__sInfo['values'] = '[s] '.$sName;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$Style = $_LinkDB->prepare($__sInfo['command']);
				$Style->bind_param('s', $sName);
				$Style->execute();
				$Style = $Style->get_result();

				if ($Style->num_rows == 0) {						# if there is NOT a saved record, then...
#file_put_contents('debug.txt', "   theming top\n", FILE_APPEND);
					$sStyle = '+';
					#$idDBRecord = ?;						# this gets defined below in the 'New Style' 'if' block
				} else {
#file_put_contents('debug.txt', "   theming btm\n", FILE_APPEND);
					$style = $Style->fetch_assoc();

					$sStyle = 'u';
					$idDBRecord = $style['id'];
				}
			}
		}

#		if ($_POST['id'] == '+') {							# we have a CREATE condition
# UPDATED 2025/08/07
#		if (! is_numeric($_POST['id'])) {						# we have a CREATE condition
		if ($sAction == '+') {								# we have a CREATE condition
#file_put_contents('debug.txt', "CREATE |".$sName."|\n", FILE_APPEND);
			if ($_POST['sTable'] == 'Styles') {
#file_put_contents('debug.txt', "   Styles\n", FILE_APPEND);
# MOVED 2025/08/14 - moved above
#				# check that we don't already have the style defined from another theme (so we don't end up with multiple of the same style in the table)
#				$__sInfo['error'] = "Failed to find an existing requested CSS style in the database.";
#				$__sInfo['command'] = "SELECT id FROM ".DB_PRFX."ModuleMaker_Styles WHERE sName=?";
#				$__sInfo['values'] = '[s] '.$sName;
#				$Style = $_LinkDB->prepare($__sInfo['command']);
#				$Style->bind_param('s', $sName);
#				$Style->execute();
#				$Style = $Style->get_result();
#
#				if ($Style->num_rows == 0) {						# if there is NOT a saved record, then...
#					$sStyle = '+';
#					#$idDBRecord = ?;							# this gets defined below
#				} else {
#					$style = $Style->fetch_assoc();
#
#					$sStyle = 'u';
#					$idDBRecord = $style['id'];
#				}

				# add the style if it doesn't already exist
				if ($sStyle == '+') {
#file_put_contents('debug.txt', "   Styles (add new)\n", FILE_APPEND);
					$__sInfo['error'] = "Failed to create a new CSS style record in the database.";
# UPDATED 2025/08/05
#					$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Styles (fkThemes,bSpecific,sName,sCSS) VALUES (?,".$bSpecific.",?,?)";
#					$__sInfo['values'] = '[i] '.$_POST['idThemes_ModuleMaker'].', [s] '.$sName.', [s] '.$_POST['sCSS_ModuleMaker'];
# REMOVED 2025/08/09
#					$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Styles (fkThemes,sName) VALUES (?,?)";
#					$__sInfo['values'] = '[i] '.$_POST['idThemes_ModuleMaker'].', [s] '.$sName;
					$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Styles (sName) VALUES (?)";
					$__sInfo['values'] = '[s] '.$sName;
					$Styles = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/08/05
#					$Styles->bind_param('iss', $_POST['idThemes_ModuleMaker'], $sName, $_POST['sCSS_ModuleMaker']);
					$Styles->bind_param('s', $sName);
					$Styles->execute();

					$idDBRecord = $Styles->insert_id;					# store the record creation id for Styles
# UPDATED 2025/08/11 - this needs to be more specific
#				} else {
#				} else if ($_POST['sTable'] == 'Objects') {
#file_put_contents('debug.txt', "   Use _Post[id]\n", FILE_APPEND);
#	 $idDBRecord = $_POST['id'];					# otherwise store the Object id for Objects
				}
			}

			# save the submitted CSS
			$__sInfo['error'] = "Failed to create a new CSS code record in the database.";
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Code (sCode) VALUES (?)";
			$__sInfo['values'] = '[s] '.$_POST['sCSS_ModuleMaker'];
			$Code = $_LinkDB->prepare($__sInfo['command']);
			$Code->bind_param('s', $_POST['sCSS_ModuleMaker']);
			$Code->execute();
			$idCode = $Code->insert_id;

			# save the Theming relationship record
			$__sInfo['error'] = "Failed to create a new CSS theming record in the database.";
# UPDATED 2025/08/06
#			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Theming (fkThemes,fkStyles,fkCode,bSpecific) VALUES (?,?,?,".$bSpecific.")";
# REMOVED 2025/08/09
#			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Theming (fkThemes,fk".$_POST['sTable'].",fkCode) VALUES (?,?,?)";
#			$__sInfo['values'] = '[i] '.$_POST['idThemes_ModuleMaker'].', [i] '.$idDBRecord.', [i] '.$idCode;
#			$stmt = $_LinkDB->prepare($__sInfo['command']);
#			$stmt->bind_param('iii', $_POST['idThemes_ModuleMaker'], $idDBRecord, $idCode);
			$__sInfo['command'] = "INSERT INTO ".DB_PRFX."ModuleMaker_Theming (fkThemes,fk".$_POST['sTable'].",fkCode) VALUES (?,?,?)";
			$__sInfo['values'] = '[i] '.$_POST['idThemes_ModuleMaker'].', [i] '.$idDBRecord.', [i] '.$idCode;
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$stmt = $_LinkDB->prepare($__sInfo['command']);
			$stmt->bind_param('iii', $_POST['idThemes_ModuleMaker'], $idDBRecord, $idCode);
			$stmt->execute();

# UPDATED 2025/08/06
#			if (! $_POST['bSpecific'])
			if ($_POST['sTable'] == 'Styles')					# if we're dealing with Styles, then return its id
				{
#file_put_contents('debug.txt', "   Styles top |".$idDBRecord."|\n", FILE_APPEND);
# UPDATED 2025/08/26
# echo "<s><msg>The style has been created successfully!</msg><data id='".$Theming->insert_id."' /></s>"; }
 echo "<s><msg>The style has been created successfully!</msg><data id='".$idDBRecord."' /></s>"; }
			else									# otherwise we do NOT need to return any id since we use the Object's id for all of this
				{
#file_put_contents('debug.txt', "   Styles btm\n", FILE_APPEND);
 echo "<s><msg>The style has been created successfully!</msg></s>"; }
		} else {									# we have an UPDATE condition
#file_put_contents('debug.txt', "UPDATE\n", FILE_APPEND);
			if ($_POST['sStyles_ModuleMaker'] != '') {			# if we're updating the styles name, then...
#file_put_contents('debug.txt', "   Name\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to update an existing CSS style name in the database.";
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Styles SET sName=? WHERE id=?";
# UPDATED 2025/08/06
#				$__sInfo['values'] = '[s] '.$_POST['sStyles_ModuleMaker'].', [i] '.$_POST['id'];
# UPDATED 2025/08/26
#				$__sInfo['values'] = '[s] '.$_POST['sStyles_ModuleMaker'].', [i] '.$theming['idStyles'];
				$__sInfo['values'] = '[s] '.$sName.', [i] '.$theming['idStyles'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$stmt = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/08/06
#				$stmt->bind_param('si', $_POST['sStyles_ModuleMaker'], $_POST['id']);
# UPDATED 2025/08/26
#				$stmt->bind_param('si', $_POST['sStyles_ModuleMaker'], $theming['idStyles']);
				$stmt->bind_param('si', $sName, $theming['idStyles']);
# UPDATED 2025/08/05
#			if ($_POST['id'] == '') {						# if we're updating an OBJECT SPECIFIC style, then..
# UPDATED 2025/08/06
#			} else if ($_POST['bSpecific']) {					# if we're updating an OBJECT SPECIFIC style, then..
			} else {
#file_put_contents('debug.txt', "   Code\n", FILE_APPEND);
				$__sInfo['error'] = "Failed to update an existing CSS style code in the database.";
# UPDATED 2025/08/05
#				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Styles SET sCSS=? WHERE sName=?";
#				$__sInfo['values'] = '[s] '.$_POST['sStyles_ModuleMaker'].', [s] '.$_POST['idObjects5_ModuleMaker'];
#				$stmt = $_LinkDB->prepare($__sInfo['command']);
#				$stmt->bind_param('ss', $_POST['sStyles_ModuleMaker'], $_POST['idObjects5_ModuleMaker']);
				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Code SET sCode=? WHERE id=?";
# UPDATED 2025/08/06
#				$__sInfo['values'] = '[s] '.$_POST['sCSS_ModuleMaker'].', [s] '.$_POST['id'];
				$__sInfo['values'] = '[s] '.$_POST['sCSS_ModuleMaker'].', [s] '.$theming['idCode'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
				$stmt = $_LinkDB->prepare($__sInfo['command']);
# UPDATED 2025/08/06
#				$stmt->bind_param('si', $_POST['sCSS_ModuleMaker'], $_POST['id']);
				$stmt->bind_param('si', $_POST['sCSS_ModuleMaker'], $theming['idCode']);
# UPDATED 2025/08/06
#			} else {								# otherwise we are updating the selected styles' css code, so...
#				$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Styles SET sCSS=? WHERE id=?";
#				$__sInfo['values'] = '[s] '.$_POST['sCSS_ModuleMaker'].', [i] '.$_POST['id'];
#				$stmt = $_LinkDB->prepare($__sInfo['command']);
#				$stmt->bind_param('si', $_POST['sCSS_ModuleMaker'], $_POST['id']);
			}
			$stmt->execute();

			echo "<s><msg>The style has been updated successfully!</msg></s>";
		}
		exit();




	# "Delete" the Selected Style
	} else if ($_POST['A'] == 'disable') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }


		# if we've made it here, the user is authorized to interact

		$__sInfo['error'] = "Failed to disable an existing CSS style in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_Styles SET bDisabled=1 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();

		echo "<s><msg>The style has been deleted successfully!</msg></s>";
		exit();
	}
	break;










    # --- RESTORE TAB ---


    case 'restore':
	# Load the Restorable Items
	if ($_POST['A'] == 'load') {
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'ro','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }

		# check that the submitting account has permission to access the module
		if (! checkPermission('read')) { exit(); }


		# if we've made it here, the user is authorized to interact

		# 1. Obtain the deleted Modules/Libraries
		$__sInfo['error'] = "Failed to find the deleted modules in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Modules WHERE bDisabled=1";
		$__sInfo['values'] = 'None';
		$Modules = $_LinkDB->query($__sInfo['command']);

		# 2. Obtain the deleted Tabs
		$__sInfo['error'] = "Failed to find the deleted tabs associated with the selected module in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Tabs WHERE bDisabled=1";
		$__sInfo['values'] = 'None';
		$Tabs = $_LinkDB->query($__sInfo['command']);

		# 3. Obtain the deleted Groups
		$__sInfo['error'] = "Failed to find the deleted groups associated with the selected tab in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Groups WHERE bDisabled=1";
		$__sInfo['values'] = 'None';
		$Groups = $_LinkDB->query($__sInfo['command']);

		# 4. Obtain the deleted Objects
		$__sInfo['error'] = "Failed to find the deleted objects associated with the selected group in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Objects WHERE bDisabled=1 ORDER BY nIndex ASC";
		$__sInfo['values'] = 'None';
		$Objects = $_LinkDB->query($__sInfo['command']);

		# 5. Obtain the deleted Languages
		$__sInfo['error'] = "Failed to find the deleted languages associated with the selected object in the database.";
		$__sInfo['command'] = "
				SELECT
					tblLanguages.id,tblLanguages.sLanguage AS sTag,tblObjects.sName
				FROM
					".DB_PRFX."ModuleMaker_Languages tblLanguages
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Objects tblObjects ON tblLanguages.fkObjects=tblObjects.id
				WHERE
					tblLanguages.bDisabled=1";
		$__sInfo['values'] = 'None';
		$Language = $_LinkDB->query($__sInfo['command']);

		# 6. Obtain the deleted Actions
		$__sInfo['error'] = "Failed to find the objects associated with the selected group in the database.";
		$__sInfo['command'] = "
				SELECT
					tblActions.id,tblActions.sName,IF(tblActions.fkModules>0, CONCAT(tblModules.sName, ' [Module]'), CONCAT(tblObjects.sName, ' [Object]')) AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Actions tblActions
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Modules tblModules ON tblActions.fkModules=tblModules.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Objects tblObjects ON tblActions.fkObjects=tblObjects.id
				WHERE
					tblActions.bDisabled=1";
		$__sInfo['values'] = 'None';
		$Action = $_LinkDB->query($__sInfo['command']);

		# 7. Obtain the deleted Parameters
		$__sInfo['error'] = "Failed to find the parameters associated with the selected action in the database.";
		$__sInfo['command'] = "
				SELECT
					tblParameters.id,tblParameters.sName,CONCAT(tblActions.sName, ' [Action]') AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Parameters tblParameters
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Actions tblActions ON tblParameters.fkActions=tblActions.id
				WHERE
					tblParameters.bDisabled=1";
		$__sInfo['values'] = 'None';
		$Parameter = $_LinkDB->query($__sInfo['command']);

		# 8. Obtain the deleted Operations
		$__sInfo['error'] = "Failed to find the operations associated with the selected action in the database.";
		$__sInfo['command'] = "
				SELECT
					tblOperations.id,
					IF(tblOperations.fkActions>0, tblActionsParent.sName, tblActionsParent.sName) AS sName,
					IF(tblOperations.fkActions>0, CONCAT(tblActions.sName, '(...);'),
						IF(LENGTH(tblCode.sCode)<8, tblCode.sCode, CONCAT('Custom [',tblOperations.id,']:',SUBSTR(tblCode.sCode, 1, 15),'...'))
					) AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Operations tblOperations
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Actions tblActionsParent ON tblOperations.fkActions_Parent=tblActionsParent.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Actions tblActions ON tblOperations.fkActions=tblActions.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
				WHERE
					tblOperations.bDisabled=1";
# UPDATED 2025/09/25
#					IF(tblOperations.fkActions>0, CONCAT(' [', tblActions.sName, ']'),
#						IF(LENGTH(tblCode.sCode)<8, tblCode.sCode, 'Custom Code')
		$__sInfo['values'] = 'None';
		$Operation = $_LinkDB->query($__sInfo['command']);

		# 9. Obtain the deleted Styling
		$__sInfo['error'] = "Failed to find the styling associated with the selected object in the database.";
		$__sInfo['command'] = "
				SELECT
					tblStyling.id,tblStyles.sName,tblObjects.sName AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Styling tblStyling
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Styles tblStyles ON tblStyling.fkStyles=tblStyles.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Objects tblObjects ON tblStyling.fkObjects=tblObjects.id
				WHERE
					tblStyling.bDisabled=1";
		$__sInfo['values'] = 'None';
		$Styling = $_LinkDB->query($__sInfo['command']);

		# 10. Obtain the deleted Layout
		$__sInfo['error'] = "Failed to find the styling associated with the selected object in the database.";
		$__sInfo['command'] = "
				SELECT
					tblLayout.id,tblGroups.sName,tblTabs.sName AS sTag
				FROM
					".DB_PRFX."ModuleMaker_Layout tblLayout
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Tabs tblTabs ON tblLayout.fkTabs=tblTabs.id
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Groups tblGroups ON tblLayout.fkGroups=tblGroups.id
				WHERE
					tblLayout.bDisabled=1";
		$__sInfo['values'] = 'None';
		$Layout = $_LinkDB->query($__sInfo['command']);

		# 11. Obtain the deleted Themes
		$__sInfo['error'] = "Failed to find the deleted themes in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Themes WHERE bDisabled=1";
		$__sInfo['values'] = 'None';
		$Themes = $_LinkDB->query($__sInfo['command']);

		# 12. Obtain the deleted Styles
		$__sInfo['error'] = "Failed to find the styles associated with the selected theme in the database.";
		$__sInfo['command'] = "SELECT id,sName FROM ".DB_PRFX."ModuleMaker_Styles WHERE bDisabled=1";
		$__sInfo['values'] = 'None';
		$Styles = $_LinkDB->query($__sInfo['command']);


		# now write the XML to the clients browser
		echo "<s>\n";
		echo "   <xml>\n";
		while ($module = $Modules->fetch_assoc())
			{ echo "	   <item id='".$module['id']."' sName=\"".$module['sName']."\" sOptgroup='Modules' />\n"; }
		while ($tab = $Tabs->fetch_assoc())
			{ echo "	   <item id='".$tab['id']."' sName=\"".$tab['sName']."\" sOptgroup='Tabs' />\n"; }
		while ($group = $Groups->fetch_assoc())
			{ echo "	   <item id='".$group['id']."' sName=\"".$group['sName']."\" sOptgroup='Groups' />\n"; }
		while ($object = $Objects->fetch_assoc())
			{ echo "	   <item id='".$object['id']."' sName=\"".$object['sName']."\" sOptgroup='Fields' />\n"; }
		while ($language = $Language->fetch_assoc())
			{ echo "	   <item id='".$language['id']."' sName=\"".$language['sName']."\" sTag='".$language['sTag']."' sOptgroup='Languages' />\n"; }
		while ($action = $Action->fetch_assoc())
			{ echo "	   <item id='".$action['id']."' sName=\"".$action['sName']."\" sTag='".$action['sTag']."' sOptgroup='Actions' />\n"; }
		while ($parameter = $Parameter->fetch_assoc())
			{ echo "	   <item id='".$parameter['id']."' sName=\"".$parameter['sName']."\" sTag='".$parameter['sTag']."' sOptgroup='Parameters' />\n"; }
		while ($operation = $Operation->fetch_assoc())
			{ echo "	   <item id='".$operation['id']."' sName=\"".$operation['sName']."\" sTag='".$operation['sTag']."' sOptgroup='Operations' />\n"; }
		while ($styling = $Styling->fetch_assoc())
			{ echo "	   <item id='".$styling['id']."' sName=\"".$styling['sName']."\" sTag='".$styling['sTag']."' sOptgroup='Styling' />\n"; }
		while ($layout = $Layout->fetch_assoc())
			{ echo "	   <item id='".$layout['id']."' sName=\"".$layout['sName']."\" sTag='".$layout['sTag']."' sOptgroup='Layout' />\n"; }
		while ($theme = $Themes->fetch_assoc())
			{ echo "	   <item id='".$theme['id']."' sName=\"".$theme['sName']."\" sOptgroup='Themes' />\n"; }
		while ($style = $Styles->fetch_assoc())
			{ echo "	   <item id='".$style['id']."' sName=\"".$style['sName']."\" sOptgroup='Styles' />\n"; }
		echo "   </xml>\n";
		echo "</s>";
		exit();




	# Restore the Selected Item
	} else if ($_POST['A'] == 'item') {
#file_put_contents('debug.txt', "RI\n_POST:".print_r($_POST,true)."\n", FILE_APPEND);
		# validate all submitted data
		if (! validate($_POST['sSessionID'],40,'a-zA-Z0-9')) { exit(); }
		if (! validate($_POST['sUsername'],128,'a-zA-Z0-9@\._\-')) { exit(); }
		if (! validate($_POST['id'],20,'0-9')) { exit(); }
		if (! validate($_POST['sType'],10,'{Modules|Tabs|Groups|Objects|Languages|Actions|Parameters|Operations|Styling|Layout|Themes|Styles}')) { exit(); }
#file_put_contents('debug.txt', "01\n", FILE_APPEND);

		# load the users account info in the global variable
		if (! loadUser($_nTimeout,$__sUser,'rw','id',DB_PRFX.'Employees','username','s|'.$_POST['sUsername'],'sid','s|'.$_POST['sSessionID'])) { exit(); }
#file_put_contents('debug.txt', "02\n", FILE_APPEND);

		# check that the submitting account has permission to access the module
		if (! checkPermission('write')) { exit(); }
#file_put_contents('debug.txt', "03\n", FILE_APPEND);


		# if we've made it here, the user is authorized to interact


		# 1. Check if the item to restore is an operation -AND- that a Load,Save,Delete,Disable is not being attempted if ANY other operations exist (since those are a single call per Action)
		if ($_POST['sType'] == 'Operations') {
# VER2 - can these two queries be merged into one?
			$__sInfo['error'] = "Failed to find existing operation in the database.";
			$__sInfo['command'] = "
				SELECT
					tblOperations.fkActions_Parent,IF(LENGTH(tblCode.sCode)<8,tblCode.sCode,'Custom') AS sCode
				FROM
					".DB_PRFX."ModuleMaker_Operations tblOperations
				LEFT JOIN
					".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
				WHERE
					tblOperations.id=?";
			$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
			$Operation = $_LinkDB->prepare($__sInfo['command']);
			$Operation->bind_param('i', $_POST['id']);
			$Operation->execute();
			$operation = $Operation->get_result()->fetch_assoc();

# LEFT OFF - if the above sCode == Save,Load,Delete,Disable then run the next block of code to check if any other operations exists for the Action and exit if there are
			switch($operation['sCode']) {
				case 'Save':
				case 'Load':
				case 'Delete':
				case 'Disable':
					$__sInfo['error'] = "Failed to find existing operations for the selected item in the database.";
					$__sInfo['command'] = "SELECT id FROM ".DB_PRFX."ModuleMaker_Operations WHERE fkActions_Parent=? AND bDisabled=0";
					$__sInfo['values'] = '[i] '.$operation['fkActions_Parent'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
					$Operations = $_LinkDB->prepare($__sInfo['command']);
					$Operations->bind_param('i', $operation['fkActions_Parent']);
					$Operations->execute();
					$Operations = $Operations->get_result();
					if ($Operations->num_rows > 0) {						# if there is NOT a saved record, then...
						echo "<f><msg>Pre-defined actions can not be restored to a list of existing operations.</msg></f>";
						exit();
					}
					break;
				default:
					$__sInfo['error'] = "Failed to find existing operations for the selected item in the database.";
					$__sInfo['command'] = "
						SELECT
							tblOperations.id,tblCode.sCode
						FROM
							".DB_PRFX."ModuleMaker_Operations tblOperations
						LEFT JOIN
							".DB_PRFX."ModuleMaker_Code tblCode ON tblOperations.fkCode=tblCode.id
						WHERE
							tblOperations.fkActions_Parent=? AND tblOperations.bDisabled=0 AND tblCode.sCode IN ('Save','Load','Delete','Disable')";
					$__sInfo['values'] = '[i] '.$operation['fkActions_Parent'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
					$Operations = $_LinkDB->prepare($__sInfo['command']);
					$Operations->bind_param('i', $operation['fkActions_Parent']);
					$Operations->execute();
					$Operations = $Operations->get_result();
					if ($Operations->num_rows > 0) {						# if there is NOT a saved record, then...
						$operations = $Operations->fetch_assoc();
						echo "<f><msg>The action can not be restored because the operations list contains a pre-defined action \"".$operations['sCode']."\".</msg></f>";
						exit();
					}
			}
		}

		# 2. If we made it here, then enable the item!
		$__sInfo['error'] = "Failed to restore the selected item in the database.";
		$__sInfo['command'] = "UPDATE ".DB_PRFX."ModuleMaker_".$_POST['sType']." SET bDisabled=0 WHERE id=?";
		$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$stmt = $_LinkDB->prepare($__sInfo['command']);
		$stmt->bind_param('i', $_POST['id']);
		$stmt->execute();
#file_put_contents('debug.txt', "04\n", FILE_APPEND);

		$__sInfo['error'] = "Failed to find the associated parent for the restored item in the database.";
		switch ($_POST['sType']) {
		    case 'Modules':	$__sInfo['command'] = "SELECT id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";			break;
		    case 'Tabs':	$__sInfo['command'] = "SELECT fkModules AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Groups':	$__sInfo['command'] = "SELECT fkTabs AS id, id AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";		break;
		    case 'Objects':	$__sInfo['command'] = "SELECT fkGroups AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";		break;
		    case 'Languages':	$__sInfo['command'] = "SELECT fkObjects AS id, sLanguage AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Actions':	$__sInfo['command'] = "SELECT IF(fkModules>0, fkModules, fkObjects) AS id, IF(fkModules>0, 'Modules', 'Objects') AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Parameters':	$__sInfo['command'] = "SELECT fkActions AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Operations':	$__sInfo['command'] = "SELECT fkActions_Parent AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Styling':	$__sInfo['command'] = "SELECT fkObjects AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";	break;
		    case 'Layout':	$__sInfo['command'] = "SELECT fkTabs AS id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";		break;
		    case 'Themes':	$__sInfo['command'] = "SELECT id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";			break;
		    case 'Styles':	$__sInfo['command'] = "SELECT id, null AS sTag FROM ".DB_PRFX."ModuleMaker_".$_POST['sType']." WHERE id=?";			break;
		}
		$__sInfo['values'] = '[i] '.$_POST['id'];
#file_put_contents('debug.txt', $__sInfo['command']."\n".$__sInfo['values']."\n", FILE_APPEND);
		$Item = $_LinkDB->prepare($__sInfo['command']);
		$Item->bind_param('i', $_POST['id']);
		$Item->execute();
		$item = $Item->get_result()->fetch_assoc();

		echo "<s><msg>The item has been restored successfully!</msg><data id='".$item['id']."' sTag=\"".$item['sTag']."\" /></s>";
		exit();
	}
	break;










    # --- ERROR ---


    default:
	echo "<f><msg>An invalid request has occurred, our staff has been notified.</msg></f>";
	if (array_key_exists('sUsername', $_POST)) { $__sInfo['name'] = $_POST['sUsername']; }
	if (array_key_exists('email', $_POST)) { $__sInfo['contact'] = $_POST['email']; }
	file_put_contents('../data/_logs/'.$_sLogModule, "---------- [ Possible Cracking Attempt ] ----------\nDate: ".gmdate("Y-m-d H:i:s",time())." GMT\nFrom: ".$_SERVER['REMOTE_ADDR']."\n\nProject: ".PROJECT."\nModule: ".MODULE."\nScript: ".SCRIPT."\n\nDB Host: ".DB_HOST."\nDB Name: ".DB_NAME."\nDB Prefix: ".DB_PRFX."\n\nName: ".$__sInfo['name']."\nContact: ".$__sInfo['contact']."\nOther: ".$__sInfo['other']."\n\nSummary: An invalid API value was passed to the script.\n\nVar Dump:\n\n_POST\n".print_r($_POST, true)."\n_GET\n".print_r($_GET, true)."\n\n\n\n", FILE_APPEND);
	sendMail($_sSecurityEmail,$_sSecurityName,$_sAlertsEmail,$_sAlertsName,'!!! Possible Cracking Attempt !!!',"<html>\n<body topmargin='0' leftmargin='0' marginwidth='0' marginheight='0' offset='0' bgcolor='#ffffff'>\n<table width='100%'>\n<tr>\n<td>&nbsp;</td>\n<td width='500'>\n<img src='".$_sUriProject."home/guest/imgs/webbooks.email_alert.png' border='0' style='float:right; padding-left: 5px;' />\n<h1 style='padding: 50px 0 10px 0; font-size: 32px; font-variant: small-caps; color: #92bfe5;'>".PROJECT."</h1>\n<h2 style='margin-bottom: 5px; font: 12pt verdana bold; color: #808080;'>Possible Cracking Attempt</h2><br />\n<p style='font: 12px/17px verdana; color: #808080; text-align: justify;'>\nTeam,<br />\n<br />\nWe might have had a possible cracking attempt made on ".$_.", from ".$_SERVER['REMOTE_ADDR'].", while attempting to pass an invalid API value.  Please investigate and correct this problem as soon as possible.  If the problem warrants contacting the end user, please do so as well by referencing the relevant information below:<br />\n<br />\n<br />\nName: ".$__sInfo['name']."<br />\nContact: ".$__sInfo['contact']."<br />\n<br />\nProject: ".PROJECT."<br />\nModule: ".MODULE."<br />\nScript: ".SCRIPT."<br />\n<br />\nDB Host: ".DB_HOST."<br />\nDB Name: ".DB_NAME."<br />\nDB Prefix: ".DB_PRFX."<br />\n<br />\nOur Error: An invalid API value was passed to the script.<br />\n<br />\nSincerely,<br />\n".PROJECT." Staff\n<br />\n<br />\n[".SCRIPT."; Body]<br />\n<br />\nVar Dump:<br />\n</p>\n<pre>_POST\n".print_r($_POST, true)."</pre><br />\n<pre>_GET\n".print_r($_GET, true)."</pre><br />\n</td>\n<td>&nbsp;</td>\n</tr>\n<table>\n</body>\n</html>");
}
?>
