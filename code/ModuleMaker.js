// ModuleMaker.js
//
// Created	2025/03/11 by Dave Henderson (support@cliquesoft.org)
// Updated	2025/09/27 by Dave Henderson (support@cliquesoft.org)
//
// Unless a valid Cliquesoft Private License (CPLv1) has been purchased for your
// device, this software is licensed under the Cliquesoft Public License (CPLv2)
// as found on the Cliquesoft website at www.cliquesoft.org.
//
// This program is distributed in the hope that it will be useful, but WITHOUT
// ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
// FOR A PARTICULAR PURPOSE. See the appropriate Cliquesoft License for details.




// GLOBALS

var _oModuleMaker;					// used for this modules' AJAX communication
var _nModuleMakerTimeout = 0;				// used to acknowledge the module's html/css has loaded so any preliminary initialization javascript calls can start
var _sModuleMakerUriSocial = '';			// used to indicate it needs to be refreshed if changed
var _bModuleMakerToggle = true;				// used to indicate which section to show: Objects (true), Actions (false)

var _sModuleMakerEvents = {
	onLoad: '-Load from Search Results-',
	onFocus: 'Focus',
	onBlur: 'Lost Focus',
	onMouseOver: 'Cursor Over Object',
	onMouseOut: 'Cursor Outside Object',
	onChange: 'Change Selection',
	onKeyPress: 'Key Press',
	onKeyDown: 'Key Pressed',
	onKeyUp: 'Key Released',
	onClick: 'Mouse Click',
	onDblClick: 'Mouse Double Click',
	onMouseDown: 'Mouse Button Press',
	onMouseUp: 'Mouse Button Release'
};
// REMOVED 2025/09/19 - individual elements can't utilize this event
//	onUnload: 'Unload',




// -- ModuleMaker API --

function ModuleMaker(sAction,Callback) {
// sAction	the available actions that this function can process: initialize (module)
// Callback	the callback to execute upon success; value can be a string or function()
	var HTML = "";
	var AT = sAction.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(' ');				// https://stackoverflow.com/questions/18379254/regex-to-split-camel-case

//	if (_bSecurityInvalid) {
//		Project(_sProjectUI,'fail',"There is an invalid character for one of your values that must be corrected first.");
//		return false;
//	}

	switch(sAction) {


		// --- STARTUP ACTIONS ---


		// Initializes the UI
		case "Initialize":											// WARNING: the 'A' and 'T' values are capitalized!
			if (! document.getElementById('idModules_ModuleMaker')){					// if the HTML/css side hasn't loaded yet, then...
				if (_nModuleMakerTimeout == 30) {							//   check if we've met the 30 second timeout threshold
					_nModuleMakerTimeout == 0;							//   reset the value
					Project(_sProjectUI,'fail',"The HTML file for the module could not be loaded. Please contact support for assistance.");	//   relay the error to the end user
					return false;									//   exit since we can't use this module under these conditions
				}

				// if we've made it here, the modules' html hasn't yet loaded, so let wait a second and try again
				_nModuleMakerTimeout++;									// increase the timeout counter by one for each failed attempt
				setTimeout(ModuleMaker(sAction,Callback),1000);
				return false;										// in any case, exit this function to prevent JS problems!
			}

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A='+sAction+'&T=Module&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID')),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'popup');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'popup');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A='+sAction+'&T=Module&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID')),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'popup');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'popup');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+sAction+'!,>Module<,(sUsername),(sSessionID)','',function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_Initialize":		// success!
//			document.getElementById('idModules_ModuleMaker').selectedIndex = -1;				// so these doesn't trip the safeguard in the 'LoadModules' function
//			document.getElementById('idModules2_ModuleMaker').selectedIndex = -1;
	// UPDATED 2025/08/14 - to prevent race conditions
	//		ModuleMaker('LoadModules',"document.getElementById('idModules_ModuleMaker').selectedIndex = 0",'idModules_ModuleMaker');		// now load the modules to the main listbox and set the index to 0
	//		ModuleMaker('LoadModules',"document.getElementById('idModules2_ModuleMaker').selectedIndex = 0",'','2','Saved');	// also add the modules to the 'Order of Operations' category and set the index to 0
//			ModuleMaker('LoadModules',null,'2');
//			ModuleMaker('LoadModules',null,'3');
//			document.getElementById('idModules3_ModuleMaker').selectedIndex = -1;
	// UPDATED 2025/08/14 - to prevent race conditions
	//		ModuleMaker('LoadModules',null,'idModules3_ModuleMaker','3');
	//		ModuleMaker('LoadModules',null,'idModules4_ModuleMaker','4');
	//		ModuleMaker('LoadModules',null,'idModules5_ModuleMaker','5');
	//		ModuleMaker('LoadThemes',null);
// UPDATED 2025/08/07
//			ModuleMaker('LoadStyles',"ModuleMaker('CloneStyles',null,'idStyles_ModuleMaker','idStyles3_ModuleMaker','*',true);",'idStyles_ModuleMaker','');
	// UPDATED 2025/08/14 - to prevent race conditions
	//		ModuleMaker('LoadStyles',"Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','',2,1);",'idStyles_ModuleMaker','');
			ModuleMaker('LoadModules',function(){
				Listbox('CopyOptions','idModules_ModuleMaker','idModules3_ModuleMaker','',2,1);
				Listbox('CopyOptions','idModules_ModuleMaker','idModules4_ModuleMaker','',2,1);
				Listbox('CopyOptions','idModules_ModuleMaker','idModules5_ModuleMaker','',2,1);
				ModuleMaker('LoadModules',function(){
					ModuleMaker('LoadThemes',function(){
						ModuleMaker('LoadStyles',function(){
// UPDATED 2025/08/25
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','',2,1);
// UPDATED 2025/08/29
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects',2,1);
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom',0,'*');
// REMOVED 2025/08/29 - these are now part of LoadStyles
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects');
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom');
							ModuleMaker('LoadRestore');
						},'idStyles_ModuleMaker','');
					});
				},'','2','Saved');
			},'idModules_ModuleMaker');

			ModuleMaker('AdjustForm',null,null,null,'events');
			break;










		// --- CODE TAB ---


		// Publish the Selected Module
		case "PublishModule":		// creates and packages the module for distribution			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the listbox object (id) that was manipulated		this
			// do NOT process this function if 'Select...' or 'New' was selected from the Module list
			if (document.getElementById('idModules3_ModuleMaker').selectedIndex == 0) {
				Project(_sProjectUI,'fail',"You must select a module or library before publishing.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=publish&T=module&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idModules3_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('nidModules3_ModuleMaker').value+'&idThemes'+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_PublishModule":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');
			break;




		// Adjust Form Objects
		case "DefineValidate":		// allows the user to select which characters are valid for input	EXAMPLES
			var HTML =	"<div id='divPopupClose' onClick=\"Project('Popup','hide');\">&times;</div>" +
				"<h3>&nbsp;Define Validate String&nbsp;</h3>" +
				"<div class='divBody divBodyFull'>" +
				"	<ul class='ModuleMaker'>" +
				"		<li><input type='button' id='oToggleCase_ModuleMaker' value='&uarr;' class='button OEButton' onClick=\"ModuleMaker('c_DefineValidate');\" /><input type='button' id='oCustomValidate_ModuleMaker' value='Custom' class='button OTButton space' onClick=\"Project('Popup','hide',null,null,&quot;document.getElementById('sValidate_ModuleMaker').focus();&quot;);\" />" +
				"		<li><select id='sLogic_ModuleMaker' size='1' class='listbox' onChange=\"ModuleMaker('t_DefineValidate',this);\"><option value='allow'>Allow</option><option value='prevent'>Prevent</option></select>" +
				"		<li onClick=\"ModuleMaker('t_DefineValidate',this);\">a-z</li>" +
				"		<li onClick=\"ModuleMaker('t_DefineValidate',this);\">A-Z</li>" +
				"		<li onClick=\"ModuleMaker('t_DefineValidate',this);\">0-9</li>" +
				"	</ul>" +
				"	<table class='ModuleMaker'>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">0</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">1</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">2</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">3</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">4</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">5</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">6</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">7</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">8</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">9</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">a</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">b</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">c</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">d</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">e</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">f</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">g</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">h</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">i</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">j</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">k</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">l</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">m</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">n</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">o</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">p</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">q</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">r</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">s</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">t</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">u</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">v</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">w</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">x</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">y</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">z</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">_</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">-</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">+</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">=</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">[</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">]</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">{</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">}</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">(</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">)</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">&lt;</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">&gt;</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">/</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">\\</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">?</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">!</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">@</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">#</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">$</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">%</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">^</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">&</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">*</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">|</td>" +
				"		</tr>" +
				"		<tr>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">.</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">,</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">;</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">:</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">'</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">\"</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">`</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">~</td>" +
				"			<td onClick=\"ModuleMaker('t_DefineValidate',this);\">[ &nbsp; ]</td>" +			// spacebar
				"			<td class='disabled' onClick=\"ModuleMaker('t_DefineValidate',this);\"></td>" +			// null
				"		</tr>" +
				"	</table>" +
				"</div>";

			// display the popup to the user
			document.getElementById('divPopup').className = 'Popup_ModuleMaker';
			document.getElementById('divPopup').innerHTML = HTML;

			ModuleMaker('p_DefineValidate');			// process any existing selections before the popup is shown

			Project('Popup','show','',true);
			break;
		case "c_DefineValidate":	// toggle the case of applicable characters between upper and lower
			var oCells = document.getElementById('divPopup').getElementsByTagName('td');

			if (oCells[10].innerHTML == 'a') {
				document.getElementById('oToggleCase_ModuleMaker').value = '\u21a1';			// &darr;
				for (let i=10; i<37; i++)
				   { oCells[i].innerHTML = oCells[i].innerHTML.toUpperCase(); }
			} else {
				document.getElementById('oToggleCase_ModuleMaker').value = '\u219f';			// &uarr;
				for (let i=10; i<37; i++)
				   { oCells[i].innerHTML = oCells[i].innerHTML.toLowerCase(); }
			}
			for (let i=10; i<37; i++) { oCells[i].className = ''; }						// remove any applied classes from the affected <td>'s

			ModuleMaker('p_DefineValidate','case');								// process any existing selections before the popup is shown
			break;
		case "p_DefineValidate":	// process the existing characters in the textbox when the popup is shown
			var oCells = document.getElementById('divPopup').getElementsByTagName('td');
			var oLIs = document.getElementById('divPopup').getElementsByTagName('li');
			var sExisting = document.getElementById('sValidate_ModuleMaker').value;
			var s_Chars = '';

			var nStart = (arguments.length < 2) ? 0 : 10;							// defines all the characters, or just the alphabet (for upper/lowercase)
			var nFinish = (arguments.length < 2) ? oCells.length : 37;

			if (sExisting.substring(0,1) == '!') {
				document.getElementById('sLogic_ModuleMaker').selectedIndex = 1;
				sExisting = sExisting.substring(1);
			}
			if (/a-z/.test(sExisting)) {
				oLIs[2].className = 'data';
				sExisting = sExisting.replace(/a-z/, '');
			}
			if (/A-Z/.test(sExisting)) {
				oLIs[3].className = 'data';
				sExisting = sExisting.replace(/A-Z/, '');
			}
			if (/0-9/.test(sExisting)) {
				oLIs[4].className = 'data';
				sExisting = sExisting.replace(/0-9/, '');
			}
			s_Chars = sExisting.split('');									// split the remaining characters into an array (each per index)
			for (let i=0; i<s_Chars.length; i++) {								// cycle those characters against...
				for (let j=nStart; j<nFinish; j++) {							// all the characters in the table...
					if (s_Chars[i] == oCells[j].innerHTML) {					// if one matches, then...
						oCells[j].className = 'data';						//   mark it as selected
						break;									//   go to the next character in the pre-selected string
					}
				}
			}
			break;
		case "t_DefineValidate":	// toggle the character in the validate string
			if (arguments[1].innerHTML == '') { return true; }						// do nothing if the blank square was pressed

			var oValidate = document.getElementById('sValidate_ModuleMaker');

			if (arguments[1].id == 'sLogic_ModuleMaker') {
				if (arguments[1].value == 'allow') { oValidate.value = oValidate.value.replace(/^!/, ''); }
				else { oValidate.value = '!' + oValidate.value; }
				return true;
			}

			if (arguments[1].className != 'data') {								// if we are selecting a character, then...
				arguments[1].className = 'data';							//   add the class to indicate it's selected
				if (arguments[1].innerHTML == '[ &nbsp; ]')						//   if the space was selected, then...
					{ oValidate.value += ' '; }
				else											//   otherwise a "normal" character was selected, so...
					{ oValidate.value += arguments[1].innerHTML; }					//     add the character to the string
			} else {											// otherwise we are de-selecting a character, so...
				let sRE = (arguments[1].innerHTML != '[') ? new RegExp(arguments[1].innerHTML, 'g') : new RegExp(/\[/, 'g');	// NOTE: we must escape this character since it denotes character classes
				arguments[1].className = '';								//   remove the class to indicate it's de-selected
				if (arguments[1].innerHTML == '[ &nbsp; ]')						//   remove the character from the string
					{ oValidate.value = oValidate.value.replace(sRE, ''); }
				else
					{ oValidate.value = oValidate.value.replace(sRE, ''); }
			}
			break;




		// Adjust Form Objects
		case "AdjustForm":		// adjusts all the object values in the form				EXAMPLES
// LEFT OFF - swap: arguments[4]>arguments[2]; actually turn these sections into 'r_ACTION' that can be called independently (and in a chain); turn this top section into a general call named ''
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the listbox object (id) that was manipulated		this				NOTE: pass 'null'/'' if 'arguments[4]=languages'
		   // arguments[3]		[string] the associated textbox id to the listbox			'sModules_ModuleMaker'		NOTE: pass 'null'/'' if 'arguments[4]=languages'; pass 'enable/disable' if 'arguments[4]=actions'; pass a numeric index value for 'modules'
		   // arguments[4]		[string] the field formerly adjusted:					'modules'
		   //					 clear,modules,tabs,groups,objects,actions,events,languages,API,operation
// MOVED 2025/07/17 - moved this into the loadtabs function
if (1 == 0) {
//			if (arguments[2] != null && arguments[2] != '') {						// if we're just clearing the 'languages', then we don't need to process the below
			if (arguments[4] != 'API' && arguments[4] != 'edit' && arguments[4] != 'events' && arguments[4] != 'languages' && arguments[4] != 'styles') {
				var oListbox = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
				var sStatus = 'enable';
// NOTE 2025/06/04 - this is disrupting Tabs/Groups/Objects sections on 'Code' tab when 'New...' is selected
				if (oListbox.selectedIndex < 2) { sStatus = 'disable'; }				// if 'Select...' or 'New' was selected, then we need to clear/reset the entire form; otherwise just 'waterfall'

				// this had to be incorporated due to 'idActions' since it has non-editable events as well as editable functions
//				if (arguments[3] == 'sActions_ModuleMaker' && ! parseInt(document.getElementById('idActions_ModuleMaker').value)) { sStatus = 'disable'; }
// UPDATED 2025/04/22
//				if (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex < 16) { sStatus = 'disable'; }
// REMOVED 2025/05/06
				if (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex < (Listbox('CountOptions','idActions_ModuleMaker','Events')+2)) { sStatus = 'disable'; }

				// adjust the parent listboxes' associated "New" textbox "display" value
//				if (oListbox.selectedIndex == 1) {							// if 'New' was selected from the listbox, then...
// UPDATED 2025/04/26
//				if (arguments[3] != null) {								// this had to be incorporated due to 'sLanguage'
				if (arguments[3] != null && isNaN(arguments[3])) {					// this had to be incorporated due to 'languages' [null] && 'modules' [numeric]
					if (oListbox.value == '+') {							// if 'New' (or 'Use' for API parameters) was selected from the listbox, then...
// REMOVED 2025/06/19 - this was updating the placeholder for everything (e.g. 'Fields')
//						document.getElementById(arguments[3]).placeholder = 'Module Name';
						document.getElementById(arguments[3]).value = '';			//    remove any prior value
						document.getElementById(arguments[3]).style.display = 'block';		//    show the associated textbox
						document.getElementById(arguments[3]).focus();				//    and set focus to it
					} else {
						document.getElementById(arguments[3]).style.display = 'none';		// otherwise, 'Select...' -or- a saved value was selected so hide the associated textbox (for new entries)
					}
				}
				// adjust the parent listboxes' associated "Delete","Edit","Save" icons "display" value
// UPDATED 2025/04/26
//				if (oListbox.selectedIndex < 2) {
				if (oListbox.selectedIndex < 2 && isNaN(arguments[3])) {				// this had to be incorporated due to 'modules' [numeric]
//					document.getElementById(arguments[3]).parentNode.getElementsByClassName('delete')[0].style.display = 'none';
//					document.getElementById(arguments[3]).parentNode.getElementsByClassName('edit')[0].style.display = 'none';
//					if (oListbox.selectedIndex == 0) {
//						document.getElementById(arguments[3]).parentNode.getElementsByClassName('save')[0].style.display = 'none';
//					} else {
//						arguments[2].parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
//						document.getElementById(arguments[3]).parentNode.getElementsByClassName('save')[0].style.display = 'block';
//					}
					oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oListbox.selectedIndex == 0) {
						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else {
						oListbox.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
// UPDATED 2025/04/26
//				} else {
				} else if (isNaN(arguments[3])) {							// this had to be incorporated due to 'modules' [numeric]
//					document.getElementById(arguments[3]).parentNode.getElementsByClassName('delete')[0].style.display = 'none';
//					document.getElementById(arguments[3]).parentNode.getElementsByClassName('edit')[0].style.display = 'block';
//					document.getElementById(arguments[3]).parentNode.getElementsByClassName('save')[0].style.display = 'none';
					oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					// this had to be incorporated due to 'idActions' since it has non-editable events as well as editable functions
					if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && parseInt(document.getElementById('idActions_ModuleMaker').value)))
						{ oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'block'; }
					oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}
			}
}

			switch(arguments[4]) {
				// NOTE: these are solo and not part of the "waterfall" actions
				case "API":
					var oAPI = document.getElementById('idParameters_ModuleMaker');
					var sAPI = document.getElementById('idActions_ModuleMaker').options[document.getElementById('idActions_ModuleMaker').selectedIndex].text + '(';
					for (var i=0; i<oAPI.options.length; i++) {
						if (i == 0) { sAPI += oAPI.options[i].text; continue; }
						sAPI += ', ' + oAPI.options[i].text;
					}
					sAPI += ');';
					document.getElementById('sAPI_ModuleMaker').value = sAPI;
					break;
				case "edit":
					arguments[2].style.display = 'none';
					arguments[2].parentNode.getElementsByClassName('delete')[0].style.display = 'block';
					// this had to be incorporated due to 'idActions' since it has non-deletable events as well as deletable functions
// UPDATED 2025/04/22
//					if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex > 15)) {
					if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex >= (Listbox('CountOptions','idActions_ModuleMaker','Events')+2))) {
						arguments[2].parentNode.getElementsByClassName('save')[0].style.marginTop = '-27px';
						arguments[2].parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}

					if (arguments[3] != null) {							// this had to be incorporated due to 'languages'
						// this had to be incorporated due to 'idActions' since it has non-deletable events as well as deletable functions
// UPDATED 2025/04/22
//						if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex > 15)) {
						if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && document.getElementById('idActions_ModuleMaker').selectedIndex >= (Listbox('CountOptions','idActions_ModuleMaker','Events')+2))) {
							document.getElementById(arguments[3]).placeholder = 'New Name';
// UPDATED 2025/08/16
//							document.getElementById(arguments[3]).value = '';		// remove any prior value
							document.getElementById(arguments[3]).value = document.getElementById(arguments[5]).options[document.getElementById(arguments[5]).selectedIndex].text;	// default to the existing name
							document.getElementById(arguments[3]).style.display = 'block';	// show the associated textbox
							document.getElementById(arguments[3]).focus();			// and set focus to it
						}
					}
					break;
				case "edited":
					var oListbox = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);

					if (oListbox.value == '+') {							// if 'New' (or 'Use' for API parameters) was selected from the listbox, then...
//alert('new');
						document.getElementById(arguments[3]).value = '';			//    remove any prior value from the associated textbox
						document.getElementById(arguments[3]).style.display = 'block';		//    show the associated textbox

						document.getElementById(arguments[3]).focus();				//    and set focus to it
					} else {
//alert('NOT new');
						document.getElementById(arguments[3]).style.display = 'none';		// otherwise, 'Select...' -or- a saved value was selected so hide the associated textbox (for new entries)
					}

					if (oListbox.selectedIndex < 2) {
//alert('top - none/save');
						oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
						oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
						if (oListbox.selectedIndex == 0) {
							oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
						} else {
							oListbox.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
							oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'block';
						}
					} else {
//alert('btm - edit');
						oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
						// this had to be incorporated due to 'idActions' since it has non-editable events as well as editable functions
						if (arguments[3] != 'sActions_ModuleMaker' || (arguments[3] == 'sActions_ModuleMaker' && parseInt(document.getElementById('idActions_ModuleMaker').value)))
							{ oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'block'; }
						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					}
					break;
				case "events":
					if (arguments[2] == '' || arguments[2] == null)
						{ document.getElementById('idActions_ModuleMaker').selectedIndex = 0; }
					document.getElementById('sAPI_ModuleMaker').value = '';
					document.getElementById('sHeader_ModuleMaker').value = '';
					// hide the "New..." textbox and all associated icons
					var oTextbox = document.getElementById('sActions_ModuleMaker');
					oTextbox.style.display = 'none';
					oTextbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oTextbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					oTextbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';

					// reset the javascript event <option>'s
					if (arguments[2] == '' || arguments[2] == null) {				// if we need a total reset of the javascript events, then...
						document.getElementById('ogEvents_ModuleMaker').innerHTML = '';
						for (Key in _sModuleMakerEvents)
							{ Listbox('AddOption','idActions_ModuleMaker', Key, _sModuleMakerEvents[Key], 'Events'); }
					} else {									// otherwise we need just a reset of the selected <option>, so...
						var oListbox = document.getElementById('idActions_ModuleMaker');
						for (Key in _sModuleMakerEvents) {					// cycle each key in the object to find a match
							if (_sModuleMakerEvents[Key] == oListbox.options[oListbox.selectedIndex].text) {	// once found...
								oListbox.options[oListbox.selectedIndex].value = Key;				// set the listbox value to the key
								break;										// exit the 'for' loop
							}
						}
					}
					break;
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//	case "languages":
			//		// erase the value from its associated textboxes
			//		document.getElementById('sPlaceholder_ModuleMaker').value = '';
			//		document.getElementById('sLabel_ModuleMaker').value = '';
			//		document.getElementById('sTooltip_ModuleMaker').value = '';
			//		document.getElementById('idLanguage_ModuleMaker').value = '+';
			//		break;
				case "themes":
					document.getElementById('idStyles_ModuleMaker').selectedIndex == 0;		// this triggers the 'if' in the block below
				case "styles":
// UPDATED 2025/07/22 - we have to increase by 1 since index below starts at 0
//					var nPredefined = 2 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects');
// UPDATED 2025/08/11 - don't need +1 since j=2 to start with
//					var nPredefined = 1 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects');
					var nPredefined = Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects');
					var sParent = '';
					var sValue = '';
					var sText = '';
					var oStyles;
					document.getElementById('sCSS_ModuleMaker').value = '';				// erase all css in the <textarea>
					if (arguments[3] == '') { document.getElementById('ogCustom_ModuleMaker').innerHTML = ''; }			// erase any custom styles that were part of the selected theme
					Listbox('OptionClass','idStyles_ModuleMaker','delete','data','*');		// remove all 'data' classes from the <option>'s
//alert('styles length |'+document.getElementById('idStyles_ModuleMaker').options.length+'|, nPredefined |'+nPredefined+'|');
					for (var i=2; i<nPredefined+2; i++) {						// reset the <option> values from database id's to their original string values
//alert('iterating |'+document.getElementById('idStyles_ModuleMaker').options[i].value+'|'+document.getElementById('idStyles_ModuleMaker').options[i].text+'|'+document.getElementById('idStyles_ModuleMaker').options[i].className+'|');
						oStyles = document.getElementById('idStyles_ModuleMaker').options[i];
						sText = oStyles.text;

						// NOTE: we had to use indexOf to detect the class name since a space would be added somehow
						if (oStyles.className.indexOf('parent') > -1) { sParent = sText;
//alert('CHANGE! (parent) |'+sText+'|'+sParent+'|');
 }		// if we've iterated to a "parent" <option> store its name for potential later use
						if (oStyles.className.indexOf('GrandChild') > -1 && oStyles.className.indexOf('GreatGrandChild') == -1) { sParent = sText.replace(/ /, '');
//alert('parent is now |'+sParent+'|');
 }	// if we've iterated to a "GrandChild" <option> store its name for potential later use

						if (sText.indexOf('100% width') > -1) { sValue = sParent+'100'; }					// if we've iterated to a "full width" style, replace with 100(%) plus its parent name
						else if (sText.indexOf(' width') > -1) { sValue = sParent+sText.substring(0,3).replace(/\//, ''); }	// if we've iterated to a "width" style, keep just the numeric values plus its parent name
						else if (sText.indexOf('in Header') > -1) { sValue = 'HeaderButton'; }					// if we've iterated to special button placement, store its target plus its parent name
// REMOVED
//						else if (sText.indexOf('in labels') > -1) { sValue = sParent+'labels'; }				// if we've iterated to an object being in the <labels> area
						else if (sText.indexOf('label') > -1 && sText != 'labels') { sValue = sParent+'Label'; }		// if we've iterated to an associated label, add it to the parent name
						else if (sText.indexOf('line') > -1) { sValue = sParent+'Line'; }					// if we've iterated to hide a whole line, add it to the parent name
						else if (sText.indexOf('toggle') > -1) { sValue = sParent+'Toggle'; }					// if we've iterated to the 'password toggle', add it to the parent name
						else if (sText.indexOf(' Table') > -1) { sValue = sText.replace(/ /, ''); }				// if we've iterated to a tab table, then remove spacing	NOTE: this is a GrandChild
						else if (sText.indexOf('Column ') > -1) { sValue = sParent+sText.replace(/ /, ''); }			// if we've iterated to a table column, then remove spacing	NOTE: this is a GreatGrandChild
						else if (sText.indexOf('Individual') > -1) { sValue = sParent+' li'; }					// if we've iterated to the 'Individual' tab option
						else if (sText.indexOf('Selected') > -1) { sValue = sParent+' li.selected'; }				// if we've iterated to the 'selected' tab option
						else if (sText.indexOf('List') > -1) { sValue = 'Group ul'; }						// if we've iterated to the group 'List'
						else if (sText.indexOf('Line') > -1) { sValue = 'Group ul li'; }						// if we've iterated to the group 'List'
// REMOVED
//						else if (sText == 'OBJECT SPECIFIC') { sValue = ''; }							// restore this one to a blank value
						else { sValue = sText; }										// otherwise transpose verbatim
//if (sText.indexOf(' width') > -1) { alert('parent, text, sValue |'+sParent+'|'+sText+'|'+sValue+'|'); }

						if (sText.indexOf(' width') > -1) {
//document.getElementById('debug').value += sValue.replace(/ /, '')+"\n";
 document.getElementById('idStyles_ModuleMaker').options[i].value = sValue.replace(/ /, ''); }
						else {
//document.getElementById('debug').value += sValue+"\n";
 document.getElementById('idStyles_ModuleMaker').options[i].value = sValue; }
					}
// RE-ESTABLISHED 2025/07/22 - the 'style' below needs to be moved into specific functions
					break;
				case "style":
//alert('totals: |'+oListbox.selectedIndex+'|' + (2 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects')) + '|');
					// if any of the pre-defined styles are selected then we need to hide all the "edit" chrome (that was shown from above)
					var oListbox = document.getElementById('idStyles_ModuleMaker');
					if (oListbox.selectedIndex != 1 && oListbox.selectedIndex < (2 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects'))) {
						oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
						oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
						document.getElementById('sStyles_ModuleMaker').style.display = 'none';
					}
					break;

// REMOVED 2025/04/08 - this would never get executed
//					if (arguments[2] != null && arguments[2] != '')										// if we're just clearing the 'languages', then we don't need to process the below line
//						{ if (oListbox.selectedIndex <2 && document.getElementById(arguments[3]).value == '') {return true;} }		// otherwise if the "Select..." or "New" options are shown -AND- the associated textbox just got shown, then there's no need to execute a callback


// LEFT OFF - make sure all the form objects enable/disable correctly

// VER2 - move most of the below into the "LoadModules|Groups|Tabs|etc" functions instead of this large collection of code
				// NOTE: these are combined, "waterfall" actions
				case "clear":								// if we want to reset the entire form, otherwise each 'case' below will trigger a 'waterfall' adjustment to the form objects
				case "modules":
					var nIndex = isNaN(arguments[3]) ? '' : arguments[3];
//alert('modules: arg[3],id,status |'+arguments[3]+'|'+'idModules'+nIndex+'_ModuleMaker'+'|'+sStatus+'|');

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		// return the 'tabs' and 'Actions' listboxes to "Select..."
			//		document.getElementById('idTabs'+nIndex+'_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('idTabs'+nIndex+'_ModuleMaker').options.length = isNaN(arguments[3]) ? 2 : 1;
// MOVED 2025/06/04
//					// enable/disable the following fields
//					if (sStatus == 'disable') {
//						document.getElementById('idTabs'+nIndex+'_ModuleMaker').className += ' disabled';
//						document.getElementById('idTabs'+nIndex+'_ModuleMaker').disabled = true;
//					} else {
//						document.getElementById('idTabs'+nIndex+'_ModuleMaker').className = document.getElementById('idTabs'+nIndex+'_ModuleMaker').className.replace(/ disabled/g, '');
//						document.getElementById('idTabs'+nIndex+'_ModuleMaker').disabled = false;
//// MOVED BELOW 2025/05/08
////						sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
//					}

					// perform some additional actions if this isn't the primary 'modules' object
					if (isNaN(arguments[3])) {					// this had to be incorporated due to 'modules' [numeric]
	// MOVED 2025/06/20 - moved below in the tabs section
	//					document.getElementById('idActions_ModuleMaker').selectedIndex = 0;
//						document.getElementById('idActions_ModuleMaker').options.length = 2;
	//					document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
	//					document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
	//					document.getElementById('idParameters_ModuleMaker').length = 0;
						// erase the value from their associated textboxes & hide them
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			document.getElementById('sTabs_ModuleMaker').value = '';
			//			document.getElementById('sTabs_ModuleMaker').style.display = 'none';
	//					document.getElementById('sParameters_ModuleMaker').value = '';
	//					document.getElementById('sDefault_ModuleMaker').value = '';
						// enable/disable the following fields
						if (sStatus == 'disable') {
// MOVED 04-26-2025
//							document.getElementById('idTabs_ModuleMaker').className += ' disabled';
//							document.getElementById('idTabs_ModuleMaker').disabled = true;

	// REMOVED 04-?-2025 - these need to be enabled/disabled upon an action selection
	//						document.getElementById('idModules2_ModuleMaker').className += ' disabled';
	//						document.getElementById('idModules2_ModuleMaker').disabled = true;
	//						document.getElementById('idActions2_ModuleMaker').className += ' disabled';
	//						document.getElementById('idActions2_ModuleMaker').disabled = true;
	//						document.getElementById('objOperationsUp_ModuleMaker').className += ' disabled';
	//						document.getElementById('objOperationsUp_ModuleMaker').disabled = true;
	//						document.getElementById('objOperationsDown_ModuleMaker').className += ' disabled';
	//						document.getElementById('objOperationsDown_ModuleMaker').disabled = true;
	//						document.getElementById('objOperationsSave_ModuleMaker').className += ' disabled';
	//						document.getElementById('objOperationsSave_ModuleMaker').disabled = true;
	//						document.getElementById('idOperations_ModuleMaker').className += ' disabled';
	//						document.getElementById('idOperations_ModuleMaker').disabled = true;

	// MOVED 2025/06/20 - moved below in the tabs section
	//						document.getElementById('idActions_ModuleMaker').className += ' disabled';
	//						document.getElementById('idActions_ModuleMaker').disabled = true;
	//						document.getElementById('sScript_ModuleMaker').className += ' disabled';
	//						document.getElementById('sScript_ModuleMaker').disabled = true;
	//						document.getElementById('objSaveCode_ModuleMaker').className += ' disabled';
	//						document.getElementById('objSaveCode_ModuleMaker').disabled = true;
	//						document.getElementById('sAPI_ModuleMaker').className += ' disabled';
	//						document.getElementById('sAPI_ModuleMaker').disabled = true;
	//						document.getElementById('sHeader_ModuleMaker').className += ' disabled';
	//						document.getElementById('sHeader_ModuleMaker').disabled = true;
						} else {
// MOVED 04-26-2025
//							document.getElementById('idTabs_ModuleMaker').className = document.getElementById('idTabs_ModuleMaker').className.replace(/ disabled/g, '');
//							document.getElementById('idTabs_ModuleMaker').disabled = false;
							if (document.getElementById('idModules_ModuleMaker').selectedIndex > 1) {	// if the user selected a saved module, then...
	// REMOVED 04-?-2025 - these need to be enabled/disabled upon an action selection
	//							document.getElementById('idModules2_ModuleMaker').className = document.getElementById('idModules2_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('idModules2_ModuleMaker').disabled = false;
	//							document.getElementById('idActions2_ModuleMaker').className = document.getElementById('idActions2_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('idActions2_ModuleMaker').disabled = false;
	//							document.getElementById('objOperationsUp_ModuleMaker').className = document.getElementById('objOperationsUp_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('objOperationsUp_ModuleMaker').disabled = false;
	//							document.getElementById('objOperationsDown_ModuleMaker').className = document.getElementById('objOperationsDown_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('objOperationsDown_ModuleMaker').disabled = false;
	//							document.getElementById('objOperationsSave_ModuleMaker').className = document.getElementById('objOperationsSave_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('objOperationsSave_ModuleMaker').disabled = false;
	//							document.getElementById('idOperations_ModuleMaker').className = document.getElementById('idOperations_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('idOperations_ModuleMaker').disabled = false;

	// MOVED 2025/06/20 - moved below in the tabs section
	//							document.getElementById('idActions_ModuleMaker').className = document.getElementById('idActions_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('idActions_ModuleMaker').disabled = false;
	//							document.getElementById('sScript_ModuleMaker').className = document.getElementById('sType_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('sScript_ModuleMaker').disabled = false;
	//							document.getElementById('objSaveCode_ModuleMaker').className = document.getElementById('objSaveCode_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('objSaveCode_ModuleMaker').disabled = false;
	//							document.getElementById('sAPI_ModuleMaker').className = document.getElementById('sAPI_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('sAPI_ModuleMaker').disabled = false;
	//							document.getElementById('sHeader_ModuleMaker').className = document.getElementById('sHeader_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('sHeader_ModuleMaker').disabled = false;
							}

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//				document.getElementById('ogEvents_ModuleMaker').style.display = 'none';
// MOVED 2025/06/06 - moved below so it works with both tabs
//							sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
						}
					}
					if (sStatus == 'enable') { sStatus = 'disable'; }				// indicate we need to disable everything below this object on the form in our "waterfall"
				case "tabs":
					var nIndex = isNaN(arguments[3]) ? '' : arguments[3];
					if (oListbox.id == 'idTabs'+nIndex+'_ModuleMaker') { sStatus = 'enable'; }	// this undoes the top-level assignment of this variable if we're manipulating the tabs
//alert('tabs: arg[3],id,status |'+arguments[3]+'|'+'idTabs'+nIndex+'_ModuleMaker'+'|'+sStatus+'|');

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		// return the 'groups' listbox to "Select..."
			//		document.getElementById('idGroups'+nIndex+'_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('idGroups'+nIndex+'_ModuleMaker').options.length = isNaN(arguments[3]) ? 2 : 1;
// MOVED 2025/06/04
// REMOVED 2025/05/16 - this was enabling, prematurely, the 'Groups' <select> on the 'Design' tab when a module was selected
//					// enable/disable the following fields
//					if (sStatus == 'disable') {
//						document.getElementById('idGroups'+nIndex+'_ModuleMaker').className += ' disabled';
//						document.getElementById('idGroups'+nIndex+'_ModuleMaker').disabled = true;
//					} else {
//						document.getElementById('idGroups'+nIndex+'_ModuleMaker').className = document.getElementById('idGroups'+nIndex+'_ModuleMaker').className.replace(/ disabled/g, '');
//						document.getElementById('idGroups'+nIndex+'_ModuleMaker').disabled = false;
//// MOVED BELOW 2025/05/08
////						sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
//					}
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		if (sStatus == 'disable') {
			//			document.getElementById('idTabs'+nIndex+'_ModuleMaker').className += ' disabled';
			//			document.getElementById('idTabs'+nIndex+'_ModuleMaker').disabled = true;
			//		} else {
			//			document.getElementById('idTabs'+nIndex+'_ModuleMaker').className = document.getElementById('idTabs'+nIndex+'_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('idTabs'+nIndex+'_ModuleMaker').disabled = false;
// MOVED BELOW 2025/05/08
//						sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
			//		}

					if (isNaN(arguments[3])) {					// this had to be incorporated due to 'modules' [numeric]
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			document.getElementById('idActions_ModuleMaker').selectedIndex = 0;
//						document.getElementById('idActions_ModuleMaker').options.length = 2;
			//			document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
			//			document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
			//			document.getElementById('idParameters_ModuleMaker').length = 0;
			//			// erase the value from their associated textboxes & hide them
//						document.getElementById('sTabs_ModuleMaker').value = '';
//						document.getElementById('sTabs_ModuleMaker').style.display = 'none';
			//			document.getElementById('sParameters_ModuleMaker').value = '';
			//			document.getElementById('sDefault_ModuleMaker').value = '';
//alert('tab adjustment |'+sStatus+'|'+nIndex+'|'+document.getElementById('idTabs_ModuleMaker').selectedIndex+'|');
//if (sStatus == 'enable' && nIndex == '' && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0) {
if (nIndex == '' && document.getElementById('idTabs_ModuleMaker').selectedIndex > 0) {
			//				document.getElementById('idActions_ModuleMaker').className += ' disabled';
			//				document.getElementById('idActions_ModuleMaker').disabled = true;
			//				document.getElementById('sScript_ModuleMaker').className += ' disabled';
			//				document.getElementById('sScript_ModuleMaker').disabled = true;
			//				document.getElementById('objSaveCode_ModuleMaker').className += ' disabled';
			//				document.getElementById('objSaveCode_ModuleMaker').disabled = true;
			//				document.getElementById('sAPI_ModuleMaker').className += ' disabled';
			//				document.getElementById('sAPI_ModuleMaker').disabled = true;
			//				document.getElementById('sHeader_ModuleMaker').className += ' disabled';
			//				document.getElementById('sHeader_ModuleMaker').disabled = true;
//} else if (sStatus == 'disable' && nIndex == '' && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0) {
} else if (nIndex == '' && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0) {
			//					document.getElementById('idActions_ModuleMaker').className = document.getElementById('idActions_ModuleMaker').className.replace(/ disabled/g, '');
			//					document.getElementById('idActions_ModuleMaker').disabled = false;
			//					document.getElementById('sScript_ModuleMaker').className = document.getElementById('sType_ModuleMaker').className.replace(/ disabled/g, '');
			//					document.getElementById('sScript_ModuleMaker').disabled = false;
			//					document.getElementById('objSaveCode_ModuleMaker').className = document.getElementById('objSaveCode_ModuleMaker').className.replace(/ disabled/g, '');
			//					document.getElementById('objSaveCode_ModuleMaker').disabled = false;
			//					document.getElementById('sAPI_ModuleMaker').className = document.getElementById('sAPI_ModuleMaker').className.replace(/ disabled/g, '');
			//					document.getElementById('sAPI_ModuleMaker').disabled = false;
			//					document.getElementById('sHeader_ModuleMaker').className = document.getElementById('sHeader_ModuleMaker').className.replace(/ disabled/g, '');
			//					document.getElementById('sHeader_ModuleMaker').disabled = false;

			//					document.getElementById('ogEvents_ModuleMaker').style.display = 'none';
}
					}

					// perform some additional actions if this isn't the primary 'modules' object
					if (isNaN(arguments[3])) {					// this had to be incorporated due to 'modules' [numeric]
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			// erase the value from its associated textbox & hide it
			//			document.getElementById('sGroups_ModuleMaker').value = '';
			//			document.getElementById('sGroups_ModuleMaker').style.display = 'none';
			//			// enable/disable the following field
						if (sStatus == 'disable') {
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//				// hide the "New..." textbox and all associated icons
			//				var oTextbox = document.getElementById('sTabs_ModuleMaker');
			//				oTextbox.style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';

							// enable the 'Actions' fields
	// MOVED ABOVE 2025/06/20
	//						if (arguments[4] == 'tabs') {		// NOTE: added this 'if' to triggered if 'case: tabs' was explicitly called (instead of 'waterfall'); also we need to do the opposite with the actions as opposed to the tabs
//								ModuleMaker('AdjustForm',null,null,'enable','actions');
	//							document.getElementById('idActions_ModuleMaker').className = document.getElementById('idActions_ModuleMaker').className.replace(/ disabled/g, '');
	//							document.getElementById('idActions_ModuleMaker').disabled = false;
	//							document.getElementById('ogEvents_ModuleMaker').style.display = 'none';
//								if (document.getElementById('idTabs_ModuleMaker').selectedIndex < 2) {
//alert('tabs - loading actions');
// ModuleMaker('LoadActions'); }
	//						}
						} else {
							// disable the 'Actions' fields
	// MOVED ABOVE 2025/06/20
	//						if (arguments[4] == 'tabs') {		// NOTE: added this 'if' to triggered if 'case: tabs' was explicitly called (instead of 'waterfall'); also we need to do the opposite with the actions as opposed to the tabs
//								ModuleMaker('AdjustForm',null,null,'disable','actions');
	//							document.getElementById('idActions_ModuleMaker').className += ' disabled';
	//							document.getElementById('idActions_ModuleMaker').disabled = true;
	//						}
							sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
						}
					}
//if (oListbox.id == 'idTabs'+nIndex+'_ModuleMaker') {
//alert('debug check objects');
//return true;
//}
				case "groups":
//alert('argument[4] |'+arguments[4]+'|');
					var nIndex = isNaN(arguments[3]) ? '' : arguments[3];
					if (oListbox.id == 'idGroups'+nIndex+'_ModuleMaker') { sStatus = 'enable'; }	// this undoes the top-level assignment of this variable if we're manipulating the tabs
//alert('groups: arg[3],id,status |'+arguments[3]+'|'+'idGroups'+nIndex+'_ModuleMaker'+'|'+sStatus+'|');

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		// enable/disable the following fields
			//		if (sStatus == 'disable') {
			//			document.getElementById('idGroups'+nIndex+'_ModuleMaker').className += ' disabled';
			//			document.getElementById('idGroups'+nIndex+'_ModuleMaker').disabled = true;
			//		} else {
			//			document.getElementById('idGroups'+nIndex+'_ModuleMaker').className = document.getElementById('idGroups'+nIndex+'_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('idGroups'+nIndex+'_ModuleMaker').disabled = false;
			//		}

					// perform some additional actions if this isn't the primary 'modules' object
					if (isNaN(arguments[3])) {					// this had to be incorporated due to 'modules' [numeric]
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			// return the 'objects' listbox to "Select..."
			//			document.getElementById('idObjects_ModuleMaker').selectedIndex = 0;
			//			document.getElementById('idObjects_ModuleMaker').options.length = isNaN(arguments[3]) ? 2 : 1;
			//			// erase the value from its associated textbox & hide it
			//			document.getElementById('sObjects_ModuleMaker').value = '';
			//			document.getElementById('sObjects_ModuleMaker').style.display = 'none';
			//			// enable/disable the following field
						if (sStatus == 'disable') {
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//				// hide the "New..." textbox and all associated icons
			//				var oTextbox = document.getElementById('sGroups_ModuleMaker');
			//				oTextbox.style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';

// MOVED 2025/06/04
//							// disabled the associated objects
//							document.getElementById('idObjects_ModuleMaker').className += ' disabled';
//							document.getElementById('idObjects_ModuleMaker').disabled = true;
						} else {
// MOVED 2025/06/04
//							// enabled the associated objects
//							document.getElementById('idObjects_ModuleMaker').className = document.getElementById('idObjects_ModuleMaker').className.replace(/ disabled/g, '');
//							document.getElementById('idObjects_ModuleMaker').disabled = false;
							sStatus = 'disable';				// indicate we need to disable everything below this object on the form in our "waterfall"
						}

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			// disable the 'Actions' fields if 'Groups' go back to 'Select...' or 'New'
			//			if (arguments[4] == 'groups' && document.getElementById('idGroups_ModuleMaker').selectedIndex < 2) {		// NOTE: added this 'if' to triggered if 'case: tabs' was explicitly called (instead of 'waterfall'); also we need to do the opposite with the actions as opposed to the tabs
//alert('disable actions when changin groups');
			//				document.getElementById('idActions_ModuleMaker').className += ' disabled';
			//				document.getElementById('idActions_ModuleMaker').disabled = true;
			//			}
			//			if (arguments[4] == 'tabs') {		// NOTE: this MUST come in the 'groups' section and not the 'tabs' due to objects being enabled and producing incorrect results
			//				if (document.getElementById('idTabs_ModuleMaker').selectedIndex < 2)
			//					{ ModuleMaker('LoadActions'); }
			//			}
					} else {
			//			ModuleMaker('LoadObjects',null,'idObjects3_ModuleMaker','3');
					}
				case "objects":
					var nIndex = isNaN(arguments[3]) ? '' : arguments[3];
					if (oListbox.id == 'idObjects'+nIndex+'_ModuleMaker') { sStatus = 'enable'; }	// this undoes the top-level assignment of this variable if we're manipulating the tabs
					else if (nIndex == 3 && document.getElementById('idGroups'+nIndex+'_ModuleMaker').selectedIndex == 0) { sStatus = 'disable'; }
//alert('objects: arg[3],id,status |'+arguments[3]+'|'+'idObjects'+nIndex+'_ModuleMaker'+'|'+sStatus+'|');

			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		// enable/disable the following fields
			//		if (sStatus == 'disable') {
			//			document.getElementById('idObjects'+nIndex+'_ModuleMaker').className += ' disabled';
			//			document.getElementById('idObjects'+nIndex+'_ModuleMaker').disabled = true;
			//		} else {
			//			document.getElementById('idObjects'+nIndex+'_ModuleMaker').className = document.getElementById('idObjects'+nIndex+'_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('idObjects'+nIndex+'_ModuleMaker').disabled = false;
			//		}

if (isNaN(arguments[3])) {
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//		// reset listbox values
			//		document.getElementById('sVisibility_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('sType_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('nParent_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('sLanguage_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
			//		document.getElementById('idParameters_ModuleMaker').length = 0;
					// erase the value from its associated textboxes
			//		document.getElementById('sValue_ModuleMaker').value = '';
			//		document.getElementById('nMaxLength_ModuleMaker').value = '';
			//		document.getElementById('sValidate_ModuleMaker').value = '';
// REMOVED 2025/04/30
//					document.getElementById('sClass_ModuleMaker').value = '';
			//		document.getElementById('sTag_ModuleMaker').value = '';
			//		document.getElementById('sPlaceholder_ModuleMaker').value = '';
			//		document.getElementById('sLabel_ModuleMaker').value = '';
			//		document.getElementById('sTooltip_ModuleMaker').value = '';
			//		document.getElementById('idLanguage_ModuleMaker').value = '+';
			//		document.getElementById('sParameters_ModuleMaker').value = '';
			//		document.getElementById('sDefault_ModuleMaker').value = '';
			//		document.getElementById('sLanguage_ModuleMaker').parentNode.getElementsByClassName('delete')[0].style.display = 'none';

//if (oListbox.selectedIndex < 2) { return true; }
if (oListbox.selectedIndex < 2) { sStatus = 'disable' }

					// enable/disable the following fields
					if (sStatus == 'disable') {
			// MOVED 2025/07/17 - moved this into the loadtabs function
			//			// hide the "New..." textbox and all associated icons
			//			var oTextbox = document.getElementById('sObjects_ModuleMaker');
			//			if (oListbox.selectedIndex != 1) {					// do NOT hide these if 'New...' is selected
			//				oTextbox.style.display = 'none';
			//				oTextbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
			//			}
			//			oTextbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
			//			oTextbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';

			//			// disable the associated objects
			//			document.getElementById('sVisibility_ModuleMaker').className += ' disabled';
			//			document.getElementById('sVisibility_ModuleMaker').disabled = true;
			//			document.getElementById('sType_ModuleMaker').className += ' disabled';
			//			document.getElementById('sType_ModuleMaker').disabled = true;
			//			document.getElementById('nParent_ModuleMaker').className += ' disabled';
			//			document.getElementById('nParent_ModuleMaker').disabled = true;
			//			document.getElementById('sLanguage_ModuleMaker').className += ' disabled';
			//			document.getElementById('sLanguage_ModuleMaker').disabled = true;
			//			document.getElementById('sValue_ModuleMaker').className += ' disabled';
			//			document.getElementById('sValue_ModuleMaker').disabled = true;
			//			document.getElementById('nMaxLength_ModuleMaker').className += ' disabled';
			//			document.getElementById('nMaxLength_ModuleMaker').disabled = true;
			//			document.getElementById('sValidate_ModuleMaker').className += ' disabled';
			//			document.getElementById('sValidate_ModuleMaker').disabled = true;
// REMOVED 2025/04/30
//						document.getElementById('sClass_ModuleMaker').className += ' disabled';
//						document.getElementById('sClass_ModuleMaker').disabled = true;
			//			document.getElementById('sTag_ModuleMaker').className += ' disabled';
			//			document.getElementById('sTag_ModuleMaker').disabled = true;
			//			document.getElementById('objSaveObject_ModuleMaker').className += ' disabled';
			//			document.getElementById('objSaveObject_ModuleMaker').disabled = true;
			//			document.getElementById('sLanguage_ModuleMaker').className += ' disabled';
			//			document.getElementById('sLanguage_ModuleMaker').disabled = true;
			//			document.getElementById('sPlaceholder_ModuleMaker').className += ' disabled';
			//			document.getElementById('sPlaceholder_ModuleMaker').disabled = true;
			//			document.getElementById('sLabel_ModuleMaker').className += ' disabled';
			//			document.getElementById('sLabel_ModuleMaker').disabled = true;
			//			document.getElementById('sTooltip_ModuleMaker').className += ' disabled';
			//			document.getElementById('sTooltip_ModuleMaker').disabled = true;
			//			document.getElementById('objSaveLanguage_ModuleMaker').className += ' disabled';
			//			document.getElementById('objSaveLanguage_ModuleMaker').disabled = true;

			//			if (arguments[4] == 'objects') {		// NOTE: had to put in this 'if' since this would be triggered if 'case: tabs' above was originally called (which this cancelled)
			//				// disable the 'Actions' fields
//			//				ModuleMaker('AdjustForm',null,null,'disable','actions');
			//				document.getElementById('idActions_ModuleMaker').className += ' disabled';
			//				document.getElementById('idActions_ModuleMaker').disabled = true;
			//			}
					} else {
			//			// enable the associated objects
			//			document.getElementById('sVisibility_ModuleMaker').className = document.getElementById('sVisibility_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sVisibility_ModuleMaker').disabled = false;
			//			document.getElementById('sType_ModuleMaker').className = document.getElementById('sType_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sType_ModuleMaker').disabled = false;
			//			document.getElementById('nParent_ModuleMaker').className = document.getElementById('nParent_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('nParent_ModuleMaker').disabled = false;
			//			document.getElementById('sLanguage_ModuleMaker').className = document.getElementById('sLanguage_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sLanguage_ModuleMaker').disabled = false;
			//			document.getElementById('sValue_ModuleMaker').className = document.getElementById('sValue_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sValue_ModuleMaker').disabled = false;
			//			document.getElementById('nMaxLength_ModuleMaker').className = document.getElementById('nMaxLength_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('nMaxLength_ModuleMaker').disabled = false;
			//			document.getElementById('sValidate_ModuleMaker').className = document.getElementById('sValidate_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sValidate_ModuleMaker').disabled = false;
// REMOVED 2025/04/30
//						document.getElementById('sClass_ModuleMaker').className = document.getElementById('sClass_ModuleMaker').className.replace(/ disabled/g, '');
//						document.getElementById('sClass_ModuleMaker').disabled = false;
			//			document.getElementById('sTag_ModuleMaker').className = document.getElementById('sTag_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sTag_ModuleMaker').disabled = false;
			//			document.getElementById('objSaveObject_ModuleMaker').className = document.getElementById('objSaveObject_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('objSaveObject_ModuleMaker').disabled = false;
			//			document.getElementById('sLanguage_ModuleMaker').className = document.getElementById('sLanguage_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sLanguage_ModuleMaker').disabled = false;
			//			document.getElementById('sPlaceholder_ModuleMaker').className = document.getElementById('sPlaceholder_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sPlaceholder_ModuleMaker').disabled = false;
			//			document.getElementById('sLabel_ModuleMaker').className = document.getElementById('sLabel_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sLabel_ModuleMaker').disabled = false;
			//			document.getElementById('sTooltip_ModuleMaker').className = document.getElementById('sTooltip_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('sTooltip_ModuleMaker').disabled = false;
			//			document.getElementById('objSaveLanguage_ModuleMaker').className = document.getElementById('objSaveLanguage_ModuleMaker').className.replace(/ disabled/g, '');
			//			document.getElementById('objSaveLanguage_ModuleMaker').disabled = false;

			//			if (arguments[4] == 'objects') {		// NOTE: had to put in this 'if' since this would be triggered if 'case: tabs' above was originally called (which this cancelled)
			//				// enable the 'Actions' fields
//			//				ModuleMaker('AdjustForm',null,null,'enable','actions');
			//				document.getElementById('idActions_ModuleMaker').className = document.getElementById('idActions_ModuleMaker').className.replace(/ disabled/g, '');
			//				document.getElementById('idActions_ModuleMaker').disabled = false;
			//			}

			//			document.getElementById('ogEvents_ModuleMaker').style.display = 'block';
					}

			//		// erase all the <option> classes for the 'Language' object
			//		Listbox('OptionClass','sLanguage_ModuleMaker','delete','data','*');
} else {
			//		if (document.getElementById('idModules3_ModuleMaker').selectedIndex == 0 || document.getElementById('idTabs3_ModuleMaker').selectedIndex == 0 || document.getElementById('idGroups3_ModuleMaker').selectedIndex == 0 || document.getElementById('idStyles_ModuleMaker').selectedIndex == 0) {
			//			document.getElementById('idStyles_ModuleMaker').selectedIndex = 0;
			//			ModuleMaker('AdjustForm',"ModuleMaker('LoadStyle');",'idStyles_ModuleMaker','sStyles_ModuleMaker','style');
			//		}
}
					break;




				// NOTE: this can't be in the above 'waterfall' since it needs to be conditionally called
				case "actions":
if (1 == 1) {
					// this had to be incorporated due to 'idActions' since it has non-deletable events as well as deletable functions
					if (! parseInt(document.getElementById('idActions_ModuleMaker').value))
						{ document.getElementById('idActions_ModuleMaker').parentNode.getElementsByClassName('edit')[0].style.display = 'none'; }

					// if the user isn't manipulating the Actions listbox, then we need to reset its contents
//					if (document.getElementById('idActions_ModuleMaker') != document.activeElement && document.getElementById('sActions_ModuleMaker') != document.activeElement) {
//alert('top - resetting ACTIONS');
	// this does NOT appear to be used
//						// return the 'Scripts' and 'Actions' listboxes to "Select..."
//						document.getElementById('idActions_ModuleMaker').selectedIndex = 0;
//						document.getElementById('sScript_ModuleMaker').selectedIndex = 0;
//						document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
//						document.getElementById('idParameters_ModuleMaker').selectedIndex = 0;
//						// erase the value from their associated textboxes & hide them
//						document.getElementById('sActions_ModuleMaker').value = '';
//						document.getElementById('sActions_ModuleMaker').style.display = 'none';
//						// reset the pre-defined javascript events
//						ModuleMaker('AdjustForm',null,null,null,'events');
//						// remove any saved custom functions
//						document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
//					}
//alert('after - enable/disable ACTIONS');
					// erase the value from their associated textboxes & hide them
					document.getElementById('sAPI_ModuleMaker').value = '';
					document.getElementById('sHeader_ModuleMaker').value = '';
					document.getElementById('sScript_ModuleMaker').selectedIndex = 0;			// reset the language back to "Javascript"

document.getElementById('sParameters_ModuleMaker').value = '';
document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
document.getElementById('sDefault_ModuleMaker').value = '';
document.getElementById('idParameters_ModuleMaker').length = 0;
//document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;
//document.getElementById('ogActions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
document.getElementById('idActions2_ModuleMaker').options.length = 0;
document.getElementById('idOperations_ModuleMaker').options.length = 0;
document.getElementById('ulOperations_ModuleMaker').innerHTML = '';
					// enable/disable the those fields
					if (document.getElementById('idActions_ModuleMaker').selectedIndex < 1) {			// NOTE: these need to be '< 1' so code can be entered when creating a "New" or editing an existing
//						document.getElementById('idActions_ModuleMaker').className += ' disabled';
//						document.getElementById('idActions_ModuleMaker').disabled = true;
						document.getElementById('sScript_ModuleMaker').className += ' disabled';
						document.getElementById('sScript_ModuleMaker').disabled = true;
						document.getElementById('objSaveCode_ModuleMaker').className += ' disabled';
						document.getElementById('objSaveCode_ModuleMaker').disabled = true;
						document.getElementById('sAPI_ModuleMaker').className += ' disabled';
						document.getElementById('sAPI_ModuleMaker').disabled = true;
						document.getElementById('sHeader_ModuleMaker').className += ' disabled';
						document.getElementById('sHeader_ModuleMaker').disabled = true;
					} else {
						if (document.getElementById('idModules_ModuleMaker').selectedIndex < 1) { break; }	// if the 'idModules' selection is 'Select...', then let it handle this
//						document.getElementById('idActions_ModuleMaker').className = document.getElementById('idActions_ModuleMaker').className.replace(/ disabled/g, '');
//						document.getElementById('idActions_ModuleMaker').disabled = false;
						document.getElementById('sScript_ModuleMaker').className = document.getElementById('sType_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sScript_ModuleMaker').disabled = false;
						document.getElementById('objSaveCode_ModuleMaker').className = document.getElementById('objSaveCode_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('objSaveCode_ModuleMaker').disabled = false;
						document.getElementById('sAPI_ModuleMaker').className = document.getElementById('sAPI_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sAPI_ModuleMaker').disabled = false;
						document.getElementById('sHeader_ModuleMaker').className = document.getElementById('sHeader_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sHeader_ModuleMaker').disabled = false;
					}
alert('in actions |'+document.getElementById('idModules_ModuleMaker').selectedIndex+'|'+document.getElementById('idTabs_ModuleMaker').selectedIndex+'|');
//					if (arguments[3] == 'disable') {
// UPDATED 2025/06/21
//					if (sStatus == 'disable') {
if (document.getElementById('idModules_ModuleMaker').selectedIndex < 2 || document.getElementById('idTabs_ModuleMaker').selectedIndex > 0) {
alert('top - disable');
						// disable the 'Parameters' objects
						document.getElementById('sParameters_ModuleMaker').className += ' disabled';
						document.getElementById('sParameters_ModuleMaker').disabled = true;
						document.getElementById('sDataType_ModuleMaker').className += ' disabled';
						document.getElementById('sDataType_ModuleMaker').disabled = true;
						document.getElementById('sDefault_ModuleMaker').className += ' disabled';
						document.getElementById('sDefault_ModuleMaker').disabled = true;
						document.getElementById('idParameters_ModuleMaker').className += ' disabled';
						document.getElementById('idParameters_ModuleMaker').disabled = true;
						document.getElementById('objParameterUp_ModuleMaker').className += ' disabled';
						document.getElementById('objParameterUp_ModuleMaker').disabled = true;
						document.getElementById('objParameterDown_ModuleMaker').className += ' disabled';
						document.getElementById('objParameterDown_ModuleMaker').disabled = true;
						document.getElementById('objParameterNew_ModuleMaker').className += ' disabled';
						document.getElementById('objParameterNew_ModuleMaker').disabled = true;
						document.getElementById('objParameterSave_ModuleMaker').className += ' disabled';
						document.getElementById('objParameterSave_ModuleMaker').disabled = true;
						// disable the 'Order of Operations' objects
						document.getElementById('idModules2_ModuleMaker').className += ' disabled';
						document.getElementById('idModules2_ModuleMaker').disabled = true;
						document.getElementById('idActions2_ModuleMaker').className += ' disabled';
						document.getElementById('idActions2_ModuleMaker').disabled = true;
						document.getElementById('objOperationsUp_ModuleMaker').className += ' disabled';
						document.getElementById('objOperationsUp_ModuleMaker').disabled = true;
						document.getElementById('objOperationsDown_ModuleMaker').className += ' disabled';
						document.getElementById('objOperationsDown_ModuleMaker').disabled = true;
						document.getElementById('objOperationsSave_ModuleMaker').className += ' disabled';
						document.getElementById('objOperationsSave_ModuleMaker').disabled = true;
						document.getElementById('idOperations_ModuleMaker').className += ' disabled';
						document.getElementById('idOperations_ModuleMaker').disabled = true;
//					} else {
} else if (document.getElementById('idModules_ModuleMaker').selectedIndex > 1 && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0) {
alert('btm - enable');
						// enable the 'Parameters' objects
						document.getElementById('sParameters_ModuleMaker').className = document.getElementById('sParameters_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sParameters_ModuleMaker').disabled = false;
						document.getElementById('sDataType_ModuleMaker').className = document.getElementById('sDataType_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sDataType_ModuleMaker').disabled = false;
						document.getElementById('sDefault_ModuleMaker').className = document.getElementById('sDefault_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('sDefault_ModuleMaker').disabled = false;
						document.getElementById('idParameters_ModuleMaker').className = document.getElementById('idParameters_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('idParameters_ModuleMaker').disabled = false;
						document.getElementById('objParameterUp_ModuleMaker').className = document.getElementById('objParameterUp_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('objParameterUp_ModuleMaker').disabled = false;
						document.getElementById('objParameterDown_ModuleMaker').className = document.getElementById('objParameterDown_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('objParameterDown_ModuleMaker').disabled = false;
						document.getElementById('objParameterNew_ModuleMaker').className = document.getElementById('objParameterNew_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('objParameterNew_ModuleMaker').disabled = false;
						document.getElementById('objParameterSave_ModuleMaker').className = document.getElementById('objParameterSave_ModuleMaker').className.replace(/ disabled/g, '');
						document.getElementById('objParameterSave_ModuleMaker').disabled = false;
						// enable the 'Order of Operations' objects (if we're dealing with a module and NOT a library)
						if (! document.getElementById('idModules_ModuleMaker').options[document.getElementById('idModules_ModuleMaker').selectedIndex].text.substring(0,1) != '_') {
							document.getElementById('idModules2_ModuleMaker').className = document.getElementById('idModules2_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('idModules2_ModuleMaker').disabled = false;
							document.getElementById('idActions2_ModuleMaker').className = document.getElementById('idActions2_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('idActions2_ModuleMaker').disabled = false;
							document.getElementById('objOperationsUp_ModuleMaker').className = document.getElementById('objOperationsUp_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('objOperationsUp_ModuleMaker').disabled = false;
							document.getElementById('objOperationsDown_ModuleMaker').className = document.getElementById('objOperationsDown_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('objOperationsDown_ModuleMaker').disabled = false;
							document.getElementById('objOperationsSave_ModuleMaker').className = document.getElementById('objOperationsSave_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('objOperationsSave_ModuleMaker').disabled = false;
							document.getElementById('idOperations_ModuleMaker').className = document.getElementById('idOperations_ModuleMaker').className.replace(/ disabled/g, '');
							document.getElementById('idOperations_ModuleMaker').disabled = false;
						}
					}
alert('afterwards');
}
					break;




				case "layout":
					if (document.getElementById('idGroups3_ModuleMaker').selectedIndex == 0) {
						document.getElementById('objOperationsUp_ModuleMaker').className += ' disabled';
						document.getElementById('objOperationsUp_ModuleMaker').disabled = true;
					} else {
					}
					break;
			}

			// NOTE: this has to have it's own callback block since it won't have a corresponding 's_' function
			if (typeof(Callback) === 'function') { Callback(); }					// using this line, the value can be passed as: whatever('...') -OR- function(){alert('hello world')}
			else if (typeof(Callback) === 'string') { eval(Callback); }				// using this line, the value can be passed as: "alert('hello world');"
			break;




		// Toggle Exposed Category
		case "ToggleCategory":		// toggles which category needs to be expanded				EXAMPLES
		   // Callback			[string/function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] which category needs to expand: objects, actions, operations	'objects'
			if (arguments[2] == 'objects') {
				$('.objActions').hide('slow');
				$('.objOperations').hide('slow');
				$('.objObjects').show('slow');
// UPDATED 2025/05/14
//				$('#imgObjectsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgOperationsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgActionsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgObjectsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgOperationsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgActionsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
			} else if (arguments[2] == 'actions') {
				$('.objOperations').hide('slow');
				$('.objObjects').hide('slow');
				$('.objActions').show('slow');
// UPDATED 2025/05/14
//				$('#imgActionsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgObjectsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgOperationsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgActionsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgObjectsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgOperationsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
			} else if (arguments[2] == 'operations') {
				$('.objObjects').hide('slow');
				$('.objActions').hide('slow');
				$('.objOperations').show('slow');
// UPDATED 2025/05/14
//				$('#imgOperationsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgActionsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgObjectsToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgOperationsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgActionsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgObjectsToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');

			} else if (arguments[2] == 'themes') {
				$('.objLayout').hide('slow');
				$('.objOrder').hide('slow');
				$('.objStyles').show('slow');
				$('.objOrderStyles').show('slow');
// UPDATED 2025/05/14
//				$('#imgStylingToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgLayoutToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgOrderToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgStylingToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgLayoutToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgOrderToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
			} else if (arguments[2] == 'layout') {
				$('.objOrderStyles').hide('slow');
				$('.objStyles').hide('slow');
				$('.objOrder').hide('slow');
				$('.objLayout').show('slow');
// UPDATED 2025/05/14
//				$('#imgLayoutToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgOrderToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgStylingToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgLayoutToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgOrderToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgStylingToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
			} else if (arguments[2] == 'order') {
				$('.objStyles').hide('slow');
				$('.objLayout').hide('slow');
				$('.objOrder').show('slow');
				$('.objOrderStyles').show('slow');
// UPDATED 2025/05/14
//				$('#imgOrderToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/minus.png');
//				$('#imgLayoutToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
//				$('#imgStylingToggle').attr('src','home/'+getCookie('sUsername')+'/imgs/plus.png');
				$('#imgOrderToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/minus.png');
				$('#imgLayoutToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
				$('#imgStylingToggle').attr('src','home/'+Cookie('Obtain','sUsername')+'/imgs/plus.png');
			}
			break;










		// Load the Saved Modules
		case "LoadModules":		// loads all the saved modules						EXAMPLES		[INDICATES OPTIONAL; DEFAULT VALUE]
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox to manipulate				'2'			['']
		   // arguments[4]		[string] the <optgroup> to add the modules to				'Saved'			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];
			var sIndex = (arguments.length < 4) ? '' : arguments[3];

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var sOptgroup = (arguments.length < 5) ? '' : arguments[4];
			var nCount = (sIndex == '' || sIndex == '2') ? 2 : 1;						// stores the default <option> count (e.g. 'Select...' and 'New...')

			// reset/clear this listbox back to defaults
			oModules.selectedIndex = 0;									//   reset the Tabs to 'Select...'
			oModules.options.length = nCount;									//   erase any Tabs from a prior Module selection

			// do NOT process this function if 'Select...' or 'New' was selected from the list
//			if (document.getElementById('idModules'+sIndex+'_ModuleMaker').selectedIndex > -1 && document.getElementById('idModules'+sIndex+'_ModuleMaker').selectedIndex < 2) {
//alert('NOT loading modules since index < 2');
// return false; }
//alert('loading modules!');

			ModuleMaker('LoadTabs',null,'idTabs'+sIndex+'_ModuleMaker',sIndex);

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=modules&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID')),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex,sOptgroup);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex,sOptgroup);},function(){ModuleMaker('timeout',Callback,sIndex,sOptgroup);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=modules&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID')),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex,sOptgroup);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex,sOptgroup);},function(){ModuleMaker('timeout',Callback,sIndex,sOptgroup);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)',oClicked,function(){ModuleMaker('s_'+sAction,Callback,sIndex,sOptgroup);});
			break;
		case "s_LoadModules":		// success!
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] the index of the listbox to manipulate
		   // arguments[3]		[string] the <optgroup> to add the modules to
			var M = XML.getElementsByTagName("module");
			for (i=0; i<M.length; i++) {
				// add all the modules currently installed to the last listbox
				Listbox('AddOption','idModules'+arguments[2]+'_ModuleMaker', M[i].getAttribute('id'), M[i].getAttribute('sName'), arguments[3]);
				// also add the modules to the 'Order of Operations' category
//				Listbox('AddOption','idModules2_ModuleMaker', M[i].getAttribute('id'), M[i].getAttribute('sName'), 'Saved');
			}
			break;




		// Save the New Module
		case "SaveModule":		// saves the newly entered module					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idModules_ModuleMaker').selectedIndex == 0) { return false; }
			if (document.getElementById('idModules_ModuleMaker').selectedIndex == 1 && document.getElementById('sModules_ModuleMaker').value == '') {
//				MESSAGE="You must enter a name before saving a module.";
				Project(_sProjectUI,'fail',"You must enter a name before saving a module.");
				return false;
			}
			if (document.getElementById('idModules_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idModules_ModuleMaker',document.getElementById('sModules_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A module or library with that name already exists.");
				return false;
			}
			if (document.getElementById('sModules_ModuleMaker').style.display == 'block')
				{ if (! Security('Validate','sModules_ModuleMaker','a-zA-Z0-9 _','Module Name')) {return false;} }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idModules_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idModules_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=module&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=module&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sName='+escape(document.getElementById('sModules_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_SaveModule":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {
				// add the new module to the listbox and set the new addition as the selection
				Listbox('AddOption','idModules_ModuleMaker', DATA['id'], document.getElementById('sModules_ModuleMaker').value,'','',true);
//				document.getElementById('idModules_ModuleMaker').selectedIndex = 0;
				// also add the new module to the 'Order of Operations' category
				Listbox('AddOption','idModules2_ModuleMaker', DATA['id'], document.getElementById('sModules_ModuleMaker').value, 'Saved');
				document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;
				Listbox('AddOption','idModules3_ModuleMaker', DATA['id'], document.getElementById('sModules_ModuleMaker').value);
				Listbox('AddOption','idModules4_ModuleMaker', DATA['id'], document.getElementById('sModules_ModuleMaker').value);
				ModuleMaker('LoadTabs','','','');			// even though there won't by any tabs, this will enable the listbox to add a new one
			} else {
				// replace the old value with the new one
				Listbox('ReplaceOption','idModules_ModuleMaker',document.getElementById('idModules_ModuleMaker').value,document.getElementById('sModules_ModuleMaker').value);
				Listbox('ReplaceOption','idModules2_ModuleMaker',document.getElementById('idModules_ModuleMaker').value,document.getElementById('sModules_ModuleMaker').value,document.getElementById('idModules_ModuleMaker').value,'value');
			}

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idModules_ModuleMaker','sModules_ModuleMaker','modules');
			ModuleMaker('AdjustForm',null,'idModules_ModuleMaker','sModules_ModuleMaker','edited');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Module
		case "DisableModule":		// "deletes" (disables) the selected module				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idModules_ModuleMaker').selectedIndex < 2) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=module&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=module&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idModules_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableModule":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// delete the selected item from the list
		   	Listbox('RemoveOption','idModules_ModuleMaker');

			// Waterfall the associated listboxes
			ModuleMaker('LoadTabs',null,'idTabs_ModuleMaker');
			Listbox('CopyOptions','idModules_ModuleMaker','idModules3_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs3_ModuleMaker','3');");
			Listbox('CopyOptions','idModules_ModuleMaker','idModules4_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs4_ModuleMaker','4');");
			Listbox('CopyOptions','idModules_ModuleMaker','idModules5_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs5_ModuleMaker','5');");
			ModuleMaker('LoadModules',function(){
				ModuleMaker('LoadActions2','','2');
			},'','2','Saved');

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idModules_ModuleMaker','sModules_ModuleMaker','modules');
			ModuleMaker('AdjustForm',null,'idModules_ModuleMaker','sModules_ModuleMaker','edited');
			break;










		// Load the Saved Tabs
		case "LoadTabs":		// loads all the saved tabs						EXAMPLES		[INDICATES OPTIONAL; DEFAULT VALUE]
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox to manipulate				'2'			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];
			var sIndex = (arguments.length < 4) ? '' : arguments[3];

			if (sIndex == '2') {
//alert('exiting idTabs2');
 return false; }								// there isn't an idTabs2 (NOTE: to prevent waterfalling essentially)

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var oTabs = document.getElementById('idTabs'+sIndex+'_ModuleMaker');
			var oCreate = document.getElementById('sModules_ModuleMaker');
			var nCount = (sIndex == '') ? 2 : 1;								// stores the default <option> count (e.g. 'Select...' and 'New...')

			// reset/clear this listbox back to defaults
			oTabs.selectedIndex = 0;									//   reset the Tabs to 'Select...'
			oTabs.options.length = nCount;									//   erase any Tabs from a prior Module selection

			// en/disable the associated objects
			var bDisabled = (oModules.selectedIndex > nCount-1) ? false : true;
			var sObjects = new Array('idTabs'+sIndex+'_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// if we're adjusting the 'Tabs' listbox on the 'Code' tab (and not the 'Design' tab), then..
			if (sIndex == '') {
				// toggle the 'Create Module' inputs depending on the Modules selection
				oCreate.value = '';
				oCreate.style.display = (oModules.selectedIndex == 1) ? 'block' : 'none';
				if (oModules.selectedIndex < 2) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oModules.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oModules.selectedIndex == 1) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oModules.selectedIndex > 1) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}

// REMOVED 2025/07/23 - this will be called in loadobjects
//				ModuleMaker('LoadActions','','',sIndex);						// do a 'waterfall' event to en/disable the subsequent listboxes
			}

			ModuleMaker('LoadGroups','','',sIndex);								// do a 'waterfall' event to en/disable the subsequent listboxes

			if (oModules.selectedIndex < nCount) {
//alert('exiting loading tabs');
oCreate.focus();
 return false; }					// if Modules is 'Select...' or 'New...' then there's nothing to process

//alert('loading tabs!');

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=tabs&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkModules='+escape(document.getElementById('idModules'+sIndex+'_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=tabs&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkModules='+escape(document.getElementById('idModules'+sIndex+'_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkModules='+escape(document.getElementById('idModules'+sIndex+'_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadTabs":		// success!
		   // arguments[2]		[string] the index of the listbox to manipulate
			if (arguments[2] != '') {				// if we're dealing with the "Design" tab, then...
				document.getElementById('idTabs'+arguments[2]+'_ModuleMaker').options.length = 1;	// erase any prior contents (except "Select...")
				if (document.getElementById('idGroups'+arguments[2]+'_ModuleMaker'))			// if there's a subsequent "Groups" listbox, then erase it too
					{ document.getElementById('idGroups'+arguments[2]+'_ModuleMaker').options.length = 1; }
//				Listbox('AddOption','idTabs'+arguments[2]+'_ModuleMaker', '', 'Select...');		// add a 'Select...' record to indicate new values
			}

			var T = XML.getElementsByTagName("tab");
			for (i=0; i<T.length; i++)				// add all the modules currently installed to the last listbox
				{ Listbox('AddOption','idTabs'+arguments[2]+'_ModuleMaker', T[i].getAttribute('id'), T[i].getAttribute('sName')); }
			break;




		// Save the New Tab
		case "SaveTab":			// saves the newly entered tab						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idModules_ModuleMaker').selectedIndex < 2) {
				Project(_sProjectUI,'fail',"You must select a module before saving a tab.");
				return false;
			}
			if (document.getElementById('idTabs_ModuleMaker').selectedIndex == 1 && document.getElementById('sTabs_ModuleMaker').value == '') {
				Project(_sProjectUI,'fail',"You must enter a name before saving a tab.");
				return false;
			}
			if (document.getElementById('idTabs_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idTabs_ModuleMaker',document.getElementById('sTabs_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A tab with that name already exists.");
				return false;
			}
			if (document.getElementById('sTabs_ModuleMaker').style.display == 'block')
				{ if (! Security('Validate','sTabs_ModuleMaker','a-zA-Z','Tab Name')) {return false;} }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idTabs_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idTabs_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

			// if we've made it here, we can process the request
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=tab&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sTabs_ModuleMaker').value)+'&fkModules='+escape(document.getElementById('idModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=tab&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sTabs_ModuleMaker').value)+'&fkModules='+escape(document.getElementById('idModules_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sName='+escape(document.getElementById('sTabs_ModuleMaker').value)+'&fkModules='+escape(document.getElementById('idModules_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_SaveTab":		// success!
			// send a notification to the user			NOTE: this had to come above the following calls so the message would get displayed (it was '1' otherwise)
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				// add the new module to the listbox and set the new addition as the selection
				Listbox('AddOption','idTabs_ModuleMaker', DATA['id'], document.getElementById('sTabs_ModuleMaker').value, '', '', true);
				ModuleMaker('LoadGroups','','','');			// even though there won't by any groups, this will enable the listbox to add a new one
			} else {
				// replace the old value with the new one
				Listbox('ReplaceOption','idTabs_ModuleMaker',document.getElementById('idTabs_ModuleMaker').value,document.getElementById('sTabs_ModuleMaker').value);
			}

			// add the new module to the listbox and set 'Select...' as the selection
//			Add2List('idTabs_ModuleMaker', DATA['id'], document.getElementById('sTabs_ModuleMaker').value, 1, 0, 0);
//			document.getElementById('idTabs_ModuleMaker').selectedIndex = 0;

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idTabs_ModuleMaker','sTabs_ModuleMaker','tabs');
			ModuleMaker('AdjustForm',null,'idTabs_ModuleMaker','sTabs_ModuleMaker','edited');

			// send a notification to the user
//			Project(_sProjectUI,'succ');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Tab
		case "DisableTab":		// "deletes" (disables) the selected tab				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idTabs_ModuleMaker').selectedIndex < 2) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=tab&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idTabs_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=tab&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idTabs_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idTabs_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableTab":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// delete the selected item from the list
		   	Listbox('RemoveOption','idTabs_ModuleMaker');

			// Waterfall the associated listboxes
//alert("refreshing main groups");
			ModuleMaker('LoadGroups',null,'idGroups_ModuleMaker');			// we need to refresh the groups for the main listbox set since we removed the tab above
			for (var i=5; i>2; i--) {						// we also need to refresh the TABS for the other object sets to update their tabs were NOT updated yet
												// NOTE: we have to reverse the order since the 4th set relies on the 3rd set and was causing a "style.disabled" problem
				if (document.getElementById('idModules'+i+'_ModuleMaker').value == document.getElementById('idModules_ModuleMaker').value) {
//alert("refreshing Tab "+i);
ModuleMaker('LoadTabs',null,'',i.toString()); }
			}

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idTabs_ModuleMaker','sTabs_ModuleMaker','tabs');
			ModuleMaker('AdjustForm',null,'idTabs_ModuleMaker','sTabs_ModuleMaker','edited');
			break;










		// Load the Saved Groups
		case "LoadGroups":		// loads all the saved groups						EXAMPLES		[INDICATES OPTIONAL; DEFAULT VALUE]
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox to manipulate				'2'			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];
			var sIndex = (arguments.length < 4) ? '' : arguments[3];

			// do NOT process this function if 'Select...' or 'New' was selected from the list
//			if ((sIndex == '' && document.getElementById('idTabs'+sIndex+'_ModuleMaker').selectedIndex < 2) || (sIndex != '' && document.getElementById('idTabs'+sIndex+'_ModuleMaker').selectedIndex < 1)) {
//alert('NOT loading groups since tab index < 2');
// return false; }

			if (sIndex == '2') {
//alert('exiting idGroups2');
 return false; }								// there isn't an idGroups2 (NOTE: this is just out of precaution since LoadTabs() would stop any waterfalls)

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var oTabs = document.getElementById('idTabs'+sIndex+'_ModuleMaker');
			var oGroups = document.getElementById('idGroups'+sIndex+'_ModuleMaker');
			var oCreate = document.getElementById('sTabs_ModuleMaker');
			var nCount = (sIndex == '') ? 2 : 1;								// stores the default <option> count (e.g. 'Select...' and 'New...')

//			if (oTabs.selectedIndex < 2 && oGroups.selectedIndex == 0 && oGroups.options.length == 2) {
//alert('early exit load groups');
// return false; }

			// reset/clear this listbox back to defaults
			oGroups.selectedIndex = 0;									//   reset the Groups to 'Select...'
			oGroups.options.length = nCount;								//   erase any Groups from a prior Tabs selection

			// en/disable the associated objects
			var bDisabled = (oTabs.selectedIndex > nCount-1) ? false : true;
			var sObjects = new Array('idGroups'+sIndex+'_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// if we're adjusting the 'Groups' listbox on the 'Code' tab (and not the 'Design' tab), then..
			if (sIndex == '') {
				// toggle the 'Create Tab' inputs depending on the Tabs selection
				oCreate.value = '';
				oCreate.style.display = (oTabs.selectedIndex == 1) ? 'block' : 'none';
				if (oTabs.selectedIndex < 2) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oTabs.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oTabs.selectedIndex == 1) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oTabs.selectedIndex > 1) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}

				ModuleMaker('LoadObjects','','',sIndex);						// do a 'waterfall' event to en/disable the subsequent listboxes
// REMOVED 2025/07/23 - this will be called in loadobjects
//				ModuleMaker('LoadActions','','',sIndex);
			} else {
//alert('groups design tab waterfall');
// REMOVED 2025/07/23 - consolidated to just one object
//				ModuleMaker('LoadObjects',null,'idObjects2_ModuleMaker','2');
// UPDATED 2025/08/05
//				ModuleMaker('LoadObjects',null,'idObjects3_ModuleMaker','3');
				ModuleMaker('LoadObjects',null,'idObjects'+sIndex+'_ModuleMaker',sIndex);
				if (sIndex == '3') {
					ModuleMaker('LoadLayout');
					ModuleMaker('RenderLayout');
				}
			}

			if (oGroups.disabled == true) {
//alert('exiting groups');
oCreate.focus();
 return false; }						// if the Groups are disabled, there's no reason to process anything

//alert('loading groups');

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=groups&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkTabs='+escape(document.getElementById('idTabs'+sIndex+'_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=groups&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkTabs='+escape(document.getElementById('idTabs'+sIndex+'_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkTabs='+escape(document.getElementById('idTabs'+sIndex+'_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadGroups":		// success!
		   // arguments[2]		[string] the index of the listbox to manipulate
			if (arguments[2] != '') {				// if we're dealing with the "Design" tab, then...
				document.getElementById('idGroups'+arguments[2]+'_ModuleMaker').options.length = 1;	// erase any prior contents (except "Select...")
//				Listbox('AddOption','idGroups'+arguments[2]+'_ModuleMaker', '', 'Select...');		// add a 'Select...' record to indicate new values
			}

			var G = XML.getElementsByTagName("group");
			for (i=0; i<G.length; i++)				// add all the modules currently installed to the last listbox
				{ Listbox('AddOption','idGroups'+arguments[2]+'_ModuleMaker', G[i].getAttribute('id'), G[i].getAttribute('sName')); }
			break;




		// Save the New Group
		case "SaveGroup":		// saves the newly entered group					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idTabs_ModuleMaker').selectedIndex < 2) {
//				MESSAGE="You must select a tab before saving a group.";
				Project(_sProjectUI,'fail',"You must select a tab before saving a group.");
				return false;
			}
			if (document.getElementById('idGroups_ModuleMaker').selectedIndex == 1 && document.getElementById('sGroups_ModuleMaker').value == '') {
//				MESSAGE="You must enter a name before saving a group.";
				Project(_sProjectUI,'fail',"You must enter a name before saving a group.");
				return false;
			}
			if (document.getElementById('idGroups_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idGroups_ModuleMaker',document.getElementById('sGroups_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A group with that name already exists.");
				return false;
			}
			if (document.getElementById('sGroups_ModuleMaker').style.display == 'block')
				{ if (! Security('Validate','sGroups_ModuleMaker','a-zA-Z','Group Name')) {return false;} }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idGroups_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idGroups_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=group&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sGroups_ModuleMaker').value)+'&fkTabs='+escape(document.getElementById('idTabs_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=group&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sGroups_ModuleMaker').value)+'&fkTabs='+escape(document.getElementById('idTabs_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sName='+escape(document.getElementById('sGroups_ModuleMaker').value)+'&fkTabs='+escape(document.getElementById('idTabs_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_SaveGroup":		// success!
			// send a notification to the user			NOTE: this had to come above the following calls so the message would get displayed (it was '1' otherwise)
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				// add the new group to the listbox and set select it
				Listbox('AddOption','idGroups_ModuleMaker', DATA['id'], document.getElementById('sGroups_ModuleMaker').value, '', '', true);
// UPDATED 2025/08/16
//				ModuleMaker('AdjustForm',null,'idGroups_ModuleMaker','sGroups_ModuleMaker','groups');
				ModuleMaker('LoadObjects','','','');			// even though there won't by any objects, this will enable the listbox to add a new one
			} else {
				// replace the old value with the new one
				Listbox('ReplaceOption','idGroups_ModuleMaker',document.getElementById('idGroups_ModuleMaker').value,document.getElementById('sGroups_ModuleMaker').value);
			}

			// add the new module to the listbox and set 'Select...' as the selection
//			Add2List('idGroups_ModuleMaker', DATA['id'], document.getElementById('sGroups_ModuleMaker').value, 1, 0, 0);
//			document.getElementById('idGroups_ModuleMaker').selectedIndex = 0;

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idGroups_ModuleMaker','sGroups_ModuleMaker','groups');
			ModuleMaker('AdjustForm',null,'idGroups_ModuleMaker','sGroups_ModuleMaker','edited');

			// send a notification to the user
//			Project(_sProjectUI,'succ');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Group
		case "DisableGroup":		// "deletes" (disables) the selected group				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idGroups_ModuleMaker').selectedIndex < 2) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=group&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idGroups_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=group&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idGroups_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idGroups_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableGroup":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// reload the rendering if the deleted group is in the group listing for the rendering
			// WARNING: this MUST come before the 'RemoveOption' call below
			if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - disablegroup');
				ModuleMaker('LoadLayout');
				ModuleMaker('RenderLayout');
			}

			// delete the selected item from the list
		   	Listbox('RemoveOption','idGroups_ModuleMaker');

			// Waterfall the associated listboxes
//alert("refreshing main objects");
			ModuleMaker('LoadObjects',null,'idObjects_ModuleMaker');		// we need to refresh the objects for the main listbox set since we removed the group above
			for (var i=5; i>2; i--) {						// we also need to refresh the TABS for the other object sets to update their tabs were NOT updated yet
												// NOTE: we have to reverse the order since the 4th set relies on the 3rd set and was causing a "style.disabled" problem
				if (document.getElementById('idTabs'+i+'_ModuleMaker').value == document.getElementById('idTabs_ModuleMaker').value) {
//alert("refreshing group "+i);
ModuleMaker('LoadGroups',null,'',i.toString()); }
			}

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idGroups_ModuleMaker','sGroups_ModuleMaker','groups');
			ModuleMaker('AdjustForm',null,'idGroups_ModuleMaker','sGroups_ModuleMaker','edited');
			break;










		// Load the Saved Objects
		case "LoadObjects":		// loads all the saved objects						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox to manipulate				'2'			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];
// UPDATED 2025/08/06 - had to be changed since objects in html have been swapped around
//			var nObject = (arguments.length < 4) ? '' : arguments[3];
//			var sIndex = (nObject == '2') ? '3' : nObject;
			var sIndex = (arguments.length < 4) ? '' : arguments[3];
			var bChildren = 1;										// default value to show object children in the listing
			var sOrder = (sIndex == '2') ? 'nIndex' : 'id';

			// do NOT process this function if 'Select...' or 'New' was selected from the 'Groups' list (since there won't be any objects associated with those selections, but this function will be called)
			// NOTE: this had to be modified since there is no 'idGroups2_ModuleMaker'! Besides, the other two has different minimal 'selectedIndex'es...
//			if (sIndex == '' && document.getElementById('idGroups'+sIndex+'_ModuleMaker').selectedIndex < 2) {
			if (sIndex == '4') {
//alert('NOT loading objects since sIndex == 4');
 return false; }								// there isn't an idObjects4 (NOTE: this is just out of precaution since LoadTabs() would stop any waterfalls)

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var oTabs = document.getElementById('idTabs'+sIndex+'_ModuleMaker');
			var oGroups = document.getElementById('idGroups'+sIndex+'_ModuleMaker');
// UPDATED 2025/08/06 - had to be changed since objects in html have been swapped around
//			var oObjects = document.getElementById('idObjects'+nObject+'_ModuleMaker');
			var oObjects = document.getElementById('idObjects'+sIndex+'_ModuleMaker');
			var oCreate = document.getElementById('sGroups_ModuleMaker');
			var nCount = (sIndex == '') ? 2 : 1;

			// do nothing if there are no Groups and the selected Objects is 'Select...'
//			if (oGroups.selectedIndex < 2 && oObjects.selectedIndex == 0) { return false; }

			// reset/clear this listbox back to defaults
			oObjects.selectedIndex = 0;									//   reset the Objects to 'Select...'
			oObjects.options.length = nCount;								//   erase any Objects from a prior Tabs selection

			// en/disable the associated objects
			var bDisabled = (oGroups.selectedIndex > nCount-1) ? false : true;
			var sObjects = new Array('idObjects'+sIndex+'_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// if we're adjusting the 'Objects' listbox on the 'Code' tab (and not the 'Design' tab), then..
			if (sIndex == '') {
				// toggle the 'Create Group' inputs depending on the Group selection
				oCreate.value = '';
				oCreate.style.display = (oGroups.selectedIndex == 1) ? 'block' : 'none';
				if (oGroups.selectedIndex < 2) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oGroups.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oGroups.selectedIndex == 1) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oGroups.selectedIndex > 1) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}
			} else {
//alert('objects design tab waterfall');
				ModuleMaker('LoadOrder');
				if (sIndex == '5') { ModuleMaker('SpecificStyle'); }
			}

			ModuleMaker('LoadObject',null,'',sIndex);				// do a 'waterfall' event to disable the Objects

			if (oGroups.selectedIndex < nCount) {
//alert('exiting load objects');
//				if (oModules.selectedIndex < 2 || oTabs.selectedIndex < 2 || oGroups.selectedIndex < 2) { ModuleMaker('LoadObject'); }				// do a 'waterfall' event to disable the Objects
oCreate.focus();
				return false;
			}


// NOTE: the below may need to be refined to only index=3 so as to not trip up idGroup2!
//			if (sIndex != '' && document.getElementById('idGroups3_ModuleMaker').selectedIndex < 1) {
//alert('NOT loading obejcts since group index < 2');
//return false;
//}
//if (sIndex != '') { bChildren = 0; }
if (1 == 0) {

// left off - this will most likely go in the loadoperations function
			// NOTE: 'idGroups3' was hard coded since both categories rely on that object
			if (sIndex != '' && document.getElementById('idGroups3_ModuleMaker').selectedIndex < 1) {
				// sIndex == 2
//				document.getElementById('nOrder_ModuleMaker').options.length = 0;
		// MOVED 2025/07/17 - moved this into the loadorder function
		//		document.getElementById('idObjects2_ModuleMaker').options.length = 0;
		//		document.getElementById('idStyling_ModuleMaker').options.length = 0;
		//		document.getElementById('nOrder_ModuleMaker').className += ' disabled';
		//		document.getElementById('nOrder_ModuleMaker').disabled = true;
//				document.getElementById('idObjects2_ModuleMaker').className += ' disabled';
//				document.getElementById('idObjects2_ModuleMaker').disabled = true;
		//		document.getElementById('objOrderLeft_ModuleMaker').className += ' disabled';
		//		document.getElementById('objOrderLeft_ModuleMaker').disabled = true;
		//		document.getElementById('objOrderRight_ModuleMaker').className += ' disabled';
		//		document.getElementById('objOrderRight_ModuleMaker').disabled = true;
		//		document.getElementById('objOrderUp_ModuleMaker').className += ' disabled';
		//		document.getElementById('objOrderUp_ModuleMaker').disabled = true;
		//		document.getElementById('objOrderDown_ModuleMaker').className += ' disabled';
		//		document.getElementById('objOrderDown_ModuleMaker').disabled = true;
		//		document.getElementById('objOrderSave_ModuleMaker').className += ' disabled';
		//		document.getElementById('objOrderSave_ModuleMaker').disabled = true;
		//
		//		// sIndex == 3
		//		document.getElementById('idObjects3_ModuleMaker').options.length = 1;
		//		document.getElementById('idThemes_ModuleMaker').className += ' disabled';
		//		document.getElementById('idThemes_ModuleMaker').disabled = true;
		//		document.getElementById('idStyles_ModuleMaker').className += ' disabled';
		//		document.getElementById('idStyles_ModuleMaker').disabled = true;
		//		document.getElementById('idObjects3_ModuleMaker').className += ' disabled';
		//		document.getElementById('idObjects3_ModuleMaker').disabled = true;
//				document.getElementById('objStylingAdd_ModuleMaker').className += ' disabled';
//				document.getElementById('objStylingAdd_ModuleMaker').disabled = true;
//				document.getElementById('objStylingDel_ModuleMaker').className += ' disabled';
//				document.getElementById('objStylingDel_ModuleMaker').disabled = true;
alert("investigate - we're exiting here");
				return false;
			} else if (sIndex != '') {
				bChildren = 0;
				// sIndex == 2
//				document.getElementById('idObjects2_ModuleMaker').className = document.getElementById('idObjects2_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('idObjects2_ModuleMaker').disabled = false;
		// MOVED 2025/07/17 - moved this into the loadorder function
		//		document.getElementById('nOrder_ModuleMaker').className = document.getElementById('nOrder_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('nOrder_ModuleMaker').disabled = false;
		//		document.getElementById('objOrderLeft_ModuleMaker').className = document.getElementById('objOrderLeft_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('objOrderLeft_ModuleMaker').disabled = false;
		//		document.getElementById('objOrderRight_ModuleMaker').className = document.getElementById('objOrderRight_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('objOrderRight_ModuleMaker').disabled = false;
		//		document.getElementById('objOrderUp_ModuleMaker').className = document.getElementById('objOrderUp_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('objOrderUp_ModuleMaker').disabled = false;
		//		document.getElementById('objOrderDown_ModuleMaker').className = document.getElementById('objOrderDown_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('objOrderDown_ModuleMaker').disabled = false;
		//		document.getElementById('objOrderSave_ModuleMaker').className = document.getElementById('objOrderSave_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('objOrderSave_ModuleMaker').disabled = false;
		//		// sIndex == 3
		//		document.getElementById('idThemes_ModuleMaker').className = document.getElementById('idThemes_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('idThemes_ModuleMaker').disabled = false;
		//		document.getElementById('idStyles_ModuleMaker').className = document.getElementById('idStyles_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('idStyles_ModuleMaker').disabled = false;
		//		document.getElementById('idObjects3_ModuleMaker').className = document.getElementById('idObjects3_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('idObjects3_ModuleMaker').disabled = false;
//				document.getElementById('objStylingAdd_ModuleMaker').className = document.getElementById('objStylingAdd_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('objStylingAdd_ModuleMaker').disabled = false;
//				document.getElementById('objStylingDel_ModuleMaker').className = document.getElementById('objStylingDel_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('objStylingDel_ModuleMaker').disabled = false;
			}
}
//alert('loading objects');

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups'+sGroup+'_ModuleMaker').value)+'&bChildren='+bChildren,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups'+sGroup+'_ModuleMaker').value)+'&bChildren='+bChildren+'&sOrder='+sOrder+'&sInclude=all','','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/08/06 - had to be changed since objects in html have been swapped around
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkGroups='+escape(document.getElementById('idGroups'+sIndex+'_ModuleMaker').value)+'&bChildren='+bChildren+'&sOrder='+sOrder+'&sInclude=all',oClicked,function(){ModuleMaker('s_'+sAction,Callback,nObject);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkGroups='+escape(document.getElementById('idGroups'+sIndex+'_ModuleMaker').value)+'&bChildren='+bChildren+'&sOrder='+sOrder+'&sInclude=all',oClicked,function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadObjects":		// success!
		   // arguments[2]		[string] the index of the listbox to manipulate
			if (arguments[2] != '') {				// if we're dealing with the "Design" tab, then...
				document.getElementById('idObjects'+arguments[2]+'_ModuleMaker').options.length = 1;	// erase any prior contents (except "Select...")
//				Listbox('AddOption','idObjects'+arguments[2]+'_ModuleMaker', '', 'Select...');		// add a 'Select...' record to indicate new values
//				document.getElementById('nOrder_ModuleMaker').options.length = 0;			// erase any prior contents
			}

			var O = XML.getElementsByTagName("object");
			for (i=0; i<O.length; i++)				// add all the modules currently installed to the last listbox
				{ Listbox('AddOption','idObjects'+arguments[2]+'_ModuleMaker', O[i].getAttribute('id'), O[i].getAttribute('sName')); }
			break;




		// Load the Selected Object
		case "LoadObject":		// loads all the selected object					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox to manipulate				'2'			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];
			var sIndex = (arguments.length < 4) ? '' : arguments[3];
			var nIndex = (sIndex == '') ? 1 : 0;


			if (sIndex != '') { return false; }			// this function is only for manipulating the 'Code' tab

			// do NOT process this function if 'Select...' or 'New' was selected from the list
//			if (document.getElementById('idObjects_ModuleMaker').selectedIndex < 2) { return false; }

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var oGroups = document.getElementById('idGroups'+sIndex+'_ModuleMaker');
			var oObjects = document.getElementById('idObjects'+sIndex+'_ModuleMaker');
			var oCreate = document.getElementById('sObjects_ModuleMaker');

			// reset/clear form objects back to defaults
			document.getElementById('sVisibility_ModuleMaker').selectedIndex = 0;			// reset the Visibility to 'All'
			document.getElementById('bMandatory_ModuleMaker').selectedIndex = 0;			// reset the Mandatory to 'False'
			document.getElementById('sType_ModuleMaker').selectedIndex = 0;				// reset the Type to 'Boolean'
			document.getElementById('bEncrypted_ModuleMaker').selectedIndex = 0;			// reset the Encryption to 'No'
			document.getElementById('nParent_ModuleMaker').selectedIndex = 0;			// reset the Parent to 'None'
			document.getElementById('sValue_ModuleMaker').value = '';				// erase any Value value from a prior selection
			document.getElementById('nMaxLength_ModuleMaker').value = '';				// erase any Max Length value from a prior selection
			document.getElementById('sValidate_ModuleMaker').value = '';				// erase any Validate value from a prior selection
			document.getElementById('sListing_ModuleMaker').selectedIndex = 0;			// reset the Listing to 'No'
			document.getElementById('sTag_ModuleMaker').value = '';					// erase any Tag value from a prior selection
			document.getElementById('sLanguage_ModuleMaker').selectedIndex = 0;			// reset the Language to 'Select...'
			document.getElementById('sPlaceholder_ModuleMaker').value = '';				// erase any Placeholder value from a prior selection
			document.getElementById('sLabel_ModuleMaker').value = '';				// erase any Label value from a prior selection
			document.getElementById('sTooltip_ModuleMaker').value = '';				// erase any Tooltip value from a prior selection
			document.getElementById('sDescription_ModuleMaker').value = '';				// erase any validate value from a prior selection
			document.getElementById('idLanguage_ModuleMaker').value = '+';				// reset the Language to 'Add'

			// en/disable the associated objects
			var bDisabled = (oObjects.selectedIndex > nIndex) ? false : true;
			if (sIndex == '')
				{ var sObjects = new Array('sVisibility_ModuleMaker','bMandatory_ModuleMaker','sType_ModuleMaker','bEncrypted_ModuleMaker','nParent_ModuleMaker','sValue_ModuleMaker','nMaxLength_ModuleMaker','sValidate_ModuleMaker','sListing_ModuleMaker','sTag_ModuleMaker','objSaveObject_ModuleMaker','sLanguage_ModuleMaker','sPlaceholder_ModuleMaker','sLabel_ModuleMaker','sTooltip_ModuleMaker','sDescription_ModuleMaker','objSaveLanguage_ModuleMaker'); }
// REMOVED 2025/08/25
//			else if (sIndex != '5')
//				{ var sObjects = new Array('idStyles3_ModuleMaker'); }
//			else if (sIndex == '5')
			else
				{ var sObjects = new Array(); }

			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// if we're adjusting the 'Objects' listbox on the 'Code' tab (and not the 'Design' tab), then..
			if (sIndex == '') {
				// erase all the <option> classes for the 'Language' object
				Listbox('OptionClass','sLanguage_ModuleMaker','delete','data','*');

				// toggle the 'Delete Language' inputs depending on the Language selection
				if (document.getElementById('sLanguage_ModuleMaker').selectedIndex == 0)
					{ document.getElementById('sLanguage_ModuleMaker').parentNode.getElementsByClassName('delete')[0].style.display = 'none'; }

				// toggle the 'Create Object' inputs depending on the Object selection
				oCreate.value = '';
				oCreate.style.display = (oObjects.selectedIndex == 1) ? 'block' : 'none';
				if (oGroups.selectedIndex < 2 || oObjects.selectedIndex < 2) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oObjects.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oObjects.selectedIndex == 1) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oGroups.selectedIndex > 1 && oObjects.selectedIndex > 1) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}

				// do a 'waterfall' event to en/disable the subsequent listboxes
				ModuleMaker('LoadActions','','','');
	// REMOVED 2025/08/25 - there is no need to call these here any longer
	//		} else {
// MOVED 2025/07/23 - moved to the init() function call
//				ModuleMaker('LoadStyles');
	//			ModuleMaker('LoadStyling');
	//			ModuleMaker('LoadOrder');
			}

			// if the Groups is 'Select...' or 'New...' -OR- the same with Objects, then no need to process anything
			if (oGroups.selectedIndex < 2 || oObjects.selectedIndex < 2 || sIndex != '') {
if (oObjects.selectedIndex < 2 && sIndex == '') { oCreate.focus(); }
 return false; }
//alert('loading object');



			var id = (document.getElementById('idModules_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idObjects_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=object&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=object&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),'idObjects_ModuleMaker',function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadObject":		// success!
			var P = XML.getElementsByTagName("parent");
			document.getElementById('nParent_ModuleMaker').length = 1;	// erase any prior values from the parent listbox
			for (i=0; i<P.length; i++) {				// add all the modules currently installed to the last listbox
				if (P[i].getAttribute('id') == document.getElementById('idObjects_ModuleMaker').value) { continue; }	// skip the object we're currently viewing (since it can't be it's own parent)
				Listbox('AddOption','nParent_ModuleMaker', P[i].getAttribute('id'), P[i].getAttribute('sName'));
			}

			var O = XML.getElementsByTagName("object").item(0);
			Listbox('SelectOption','sVisibility_ModuleMaker',O.getAttribute("sVisibility"));
			Listbox('SelectOption','bMandatory_ModuleMaker',O.getAttribute("bMandatory"));
			Listbox('SelectOption','sType_ModuleMaker',O.getAttribute("sType"));
			Listbox('SelectOption','bEncrypted_ModuleMaker',O.getAttribute("bEncrypted"));
			Listbox('SelectOption','nParent_ModuleMaker',O.getAttribute("nParent"));
			document.getElementById('sValue_ModuleMaker').value = O.getAttribute("sValue");
			document.getElementById('nMaxLength_ModuleMaker').value = O.getAttribute("nMaxLength");
			document.getElementById('sValidate_ModuleMaker').value = O.getAttribute("sValidate");
			Listbox('SelectOption','sListing_ModuleMaker',O.getAttribute("sListing"));
// REMOVED 2025/04/30
//			document.getElementById('sClass_ModuleMaker').value = O.getAttribute("sClass");
			document.getElementById('sTag_ModuleMaker').value = O.getAttribute("sTag");

			ModuleMaker('EncryptObject');
// UPDATED 2025/07/18
//			ModuleMaker('AdjustForm',"ModuleMaker('LoadLanguages',null,'sLanguage_ModuleMaker');",null,null,'languages');				// clear any prior values, then load the languages for this specific object in the callback
			ModuleMaker('LoadLanguages',null,'sLanguage_ModuleMaker');
			break;




		// Save the New Object
		case "SaveObject":		// saves the newly entered object					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
		   // NOTE			the index of the object is NOT performed in javascript, but in php
			// perform some safety checks
			if (document.getElementById('idGroups_ModuleMaker').selectedIndex < 2) {
//				MESSAGE="You must select a group before saving an object.";
				Project(_sProjectUI,'fail',"You must select a group before saving an object.");
				return false;
			}
			if (document.getElementById('idObjects_ModuleMaker').selectedIndex == 1 && document.getElementById('sObjects_ModuleMaker').value == '') {
//				MESSAGE="You must enter a name before saving an object.";
				Project(_sProjectUI,'fail',"You must enter a name before saving an object.");
				return false;
			}
			if (document.getElementById('idObjects_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idObjects_ModuleMaker',document.getElementById('sObjects_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A field with that name already exists.");
				return false;
			}
			if (document.getElementById('sObjects_ModuleMaker').style.display == 'block') {
				if (! Security('Validate','sObjects_ModuleMaker','a-zA-Z0-9_-','Field Name')) { return false; }
			} else {
				if (! Security('Validate','sValue_ModuleMaker','!=<>;','Field Value')) { return false; }
				if (! Security('Validate','nMaxLength_ModuleMaker','0-9','Field Max Length')) { return false; }
				if (! Security('Validate','sTag_ModuleMaker','a-zA-Z \(\)\'\.,_-','Field Tag')) { return false; }
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idObjects_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idObjects_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error
// REMOVED ?
//			var sUpdate = '';	// used to indicate we need to update instead of create
//			if (document.getElementById('idObjects_ModuleMaker').selectedIndex > 1)
//				{ sUpdate = '&id='+document.getElementById('idObjects_ModuleMaker').value; }

// UPDATED ?
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=object&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idGroups_ModuleMaker='+escape(document.getElementById('idGroups_ModuleMaker').value)+'&sName_ModuleMaker='+escape(document.getElementById('sObjects_ModuleMaker').value)+sUpdate,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=object&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sObjects_ModuleMaker').value)+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=object&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&sName='+escape(document.getElementById('sObjects_ModuleMaker').value)+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sName='+escape(document.getElementById('sObjects_ModuleMaker').value)+'&fkGroups='+escape(document.getElementById('idGroups_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_SaveObject":		// success!
			// send a notification to the user			NOTE: this had to come above the following calls so the message would get displayed (it was '1' otherwise)
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				// add the new object to the listbox and select it
				Listbox('AddOption','idObjects_ModuleMaker', DATA['id'], document.getElementById('sObjects_ModuleMaker').value, '', '', true);
// UPDATED 2025/03/23 - there wouldn't be any actions for the object yet
//				ModuleMaker('AdjustForm',"ModuleMaker('LoadObject'); ModuleMaker('LoadActions');",'idObjects_ModuleMaker','sObjects_ModuleMaker','objects');
// REMOVED 2025/08/16 - this is now down below
//				ModuleMaker('AdjustForm',"ModuleMaker('LoadObject');",'idObjects_ModuleMaker','sObjects_ModuleMaker','objects');

				// lets clear any existing action values since this is a new object and won't have any of these
				// reset the pre-defined javascript events
				ModuleMaker('AdjustForm',null,null,null,'events');
				// remove any saved custom functions
				document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)

				ModuleMaker('LoadObject','','','');			// even though there won't by any object values, this will enable the listboxes to add them
			} else if (document.getElementById('sObjects_ModuleMaker').style.display == 'block') {	// if we're renaming the object, then...
				// replace the old value with the new one
				Listbox('ReplaceOption','idObjects_ModuleMaker',document.getElementById('idObjects_ModuleMaker').value,document.getElementById('sObjects_ModuleMaker').value);
			}

			document.getElementById('sObjects_ModuleMaker').value = '';			// remove any value here (to prevent bugs in php script)

//			Add2List('idObjects_ModuleMaker', DATA['id'], document.getElementById('sObjects_ModuleMaker').value, 1, 0, 0);
//			document.getElementById('idObjects_ModuleMaker').selectedIndex = 0;

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idObjects_ModuleMaker','sObjects_ModuleMaker','objects');
			ModuleMaker('AdjustForm',null,'idObjects_ModuleMaker','sObjects_ModuleMaker','edited');

			// reload the rendering if the deleted group is in the group listing for the rendering
			if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - saveobject');
				ModuleMaker('LoadLayout');
				ModuleMaker('RenderLayout');
			}

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Object
		case "DisableObject":		// "deletes" (disables) the selected object				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idObjects_ModuleMaker').selectedIndex < 2) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=object&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idObjects_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=object&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idObjects_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+escape(document.getElementById('idObjects_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableObject":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// delete the selected item from the list
		   	Listbox('RemoveOption','idObjects_ModuleMaker');

			// Waterfall the associated listboxes
//alert("refreshing main object");
			ModuleMaker('LoadObject',null,'idGroups_ModuleMaker');			// we need to refresh the object values for the main listbox set since we removed the object above
			for (var i=5; i>2; i--) {						// we also need to refresh the TABS for the other object sets to update their tabs were NOT updated yet
												// NOTE: we have to reverse the order since the 4th set relies on the 3rd set and was causing a "style.disabled" problem
				if (i == 4) { continue; }					// there isn't a idObjects4, so skip it
				if (document.getElementById('idGroups'+i+'_ModuleMaker').value == document.getElementById('idGroups_ModuleMaker').value) {
//alert("refreshing Objects"+i);
ModuleMaker('LoadObjects',null,'',i.toString()); }
			}

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idObjects_ModuleMaker','sObjects_ModuleMaker','objects');
			ModuleMaker('AdjustForm',null,'idObjects_ModuleMaker','sObjects_ModuleMaker','edited');

			// reload the rendering if the deleted group is in the group listing for the rendering
			if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - DisableObject');
				ModuleMaker('LoadLayout');
				ModuleMaker('RenderLayout');
			}
			break;




		// Adjusts Encryption Value
		case "EncryptObject":		// adjusts the encryption value based on type selection			EXAMPLES
			var oType = document.getElementById('sType_ModuleMaker');
			var oEncrypt = document.getElementById('bEncrypted_ModuleMaker');

			if (oType.value == 'n' || oType.value == 's' || oType.value == 't') {
				oEncrypt.disabled = false;
				oEncrypt.className = oEncrypt.className.replace(/ disabled/g, '');
			} else {
				oEncrypt.selectedIndex = 0;
				oEncrypt.disabled = true;
				oEncrypt.className = oEncrypt.className+' disabled';
			}
			break;










		// Load the Saved Languages
		case "LoadLanguages":		// loads all the saved languages					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
			var oClicked = (arguments.length < 3) ? '' : arguments[2];

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=languages&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=languages&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadLanguages":		// success!
			var L = XML.getElementsByTagName("language");
			for (i=0; i<L.length; i++)				// add all the modules currently installed to the last listbox
				{ Listbox('OptionClass','sLanguage_ModuleMaker','add','data',L[i].getAttribute("sLanguage"),'value'); }
			break;




		// Load the Selected Language
		case "LoadLanguage":		// loads all the selected language					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
			if (document.getElementById('sLanguage_ModuleMaker').selectedIndex == 0) {	// if the user selected 'Select...', then...
// UPDATED 2025/08/13
//				ModuleMaker('AdjustForm',null,null,null,'languages');
				ModuleMaker('NewLanguage');

				// hide the 'delete' icon
				document.getElementById('sLanguage_ModuleMaker').parentNode.getElementsByClassName('delete')[0].style.display = 'none';
				return false;								//    and exit
			}

//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=language&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value)+'&sLanguage='+escape(document.getElementById('sLanguage_ModuleMaker').value),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',"ModuleMaker('AdjustForm',null,null,null,'languages');",'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=language&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value)+'&sLanguage='+escape(document.getElementById('sLanguage_ModuleMaker').value),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=language&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value)+'&sLanguage='+escape(document.getElementById('sLanguage_ModuleMaker').value),'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkObjects='+escape(document.getElementById('idObjects_ModuleMaker').value)+'&sLanguage='+escape(document.getElementById('sLanguage_ModuleMaker').value),'sLanguage_ModuleMaker',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);});
			break;
		case "s_LoadLanguage":		// success!
			var L = XML.getElementsByTagName("language").item(0);
			Listbox('SelectOption','sLanguage_ModuleMaker',L.getAttribute("sLanguage"));
			document.getElementById('sPlaceholder_ModuleMaker').value = L.getAttribute("sPlaceholder");
			document.getElementById('sLabel_ModuleMaker').value = L.getAttribute("sLabel");
			document.getElementById('sTooltip_ModuleMaker').value = L.getAttribute("sTooltip");
			document.getElementById('sDescription_ModuleMaker').value = L.getAttribute("sDescription");
			document.getElementById('idLanguage_ModuleMaker').value = L.getAttribute("id");

			document.getElementById('sLanguage_ModuleMaker').parentNode.getElementsByClassName('delete')[0].style.display = 'block';
			break;
		case "f_LoadLanguage":		// failure!
			// if the user has selected a SAVED record (and not an UNSAVED pre-defined javascript event - which should NOT display anything), then we need to display a message to the user!
			if (document.getElementById('idLanguage_ModuleMaker').value != '+') { ModuleMaker('fail',Callback,'notice'); }
			break;




		// Save the New Language
		case "SaveLanguage":		// saves the newly entered language					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idObjects_ModuleMaker').selectedIndex < 2) {
//				MESSAGE="You must select an object before saving a language.";
				Project(_sProjectUI,'fail',"You must select an object before saving a language.");
				return false;
			}
			if (document.getElementById('sLanguage_ModuleMaker').selectedIndex == 0) {
//				MESSAGE="You must select a language before continuing.";
				Project(_sProjectUI,'fail',"You must select a language before continuing.");
				return false;
			}
			if (! Security('Validate','sPlaceholder_ModuleMaker','!=<>;','Language Placeholder')) { return false; }
			if (! Security('Validate','sLabel_ModuleMaker','!=<>;','Language Label')) { return false; }
			if (! Security('Validate','sTooltip_ModuleMaker','!=<>;','Language Tooltip')) { return false; }
			if (! Security('Validate','sDescription_ModuleMaker','!=<>;','Language Validate')) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idLanguage_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idLanguage_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error
//			var sUpdate = '';	// used to indicate we need to update instead of create
//			if (document.getElementById('sLanguage_ModuleMaker').selectedIndex > 0 && document.getElementById('idLanguage_ModuleMaker').value != '0')
//				{ sUpdate = '&id='+document.getElementById('idLanguage_ModuleMaker').value; }

//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=language&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sUpdate,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=language&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=language&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_SaveLanguage":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// modify the <option> class to indicate we have a language saved
			Listbox('OptionClass','sLanguage_ModuleMaker','add','data');

			// update the rendering if the object is on the same tab as the one currently being rendered
			if (document.getElementById('idTabs_ModuleMaker').value == document.getElementById('idTabs3_ModuleMaker').value)
				{
alert('updating the render - savelanguage');
 ModuleMaker('RenderLayout'); }

			// store the record id
			if (DATA.hasOwnProperty("id")) { document.getElementById('idLanguage_ModuleMaker').value = DATA['id']; }	// if we're CREATING a record, then store its newly assigned 'id'

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Language
		case "DisableLanguage":		// "deletes" (disables) the selected language				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('sLanguage_ModuleMaker').selectedIndex == 0) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=language&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idLanguage_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=language&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idLanguage_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+escape(document.getElementById('idLanguage_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableLanguage":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// modify the <option> class to indicate we have a language saved
			Listbox('OptionClass','sLanguage_ModuleMaker','delete','data');

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// hide the 'delete' icon
			document.getElementById('sLanguage_ModuleMaker').parentNode.getElementsByClassName('delete')[0].style.display = 'none';

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,null,null,'languages');
			ModuleMaker('NewLanguage');

			// reload the rendering if the deleted group is in the group listing for the rendering
			if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - DisableLanguage');
				ModuleMaker('RenderLayout');
			}
			break;




		// Reset the Language Form
		case "NewLanguage":		// resets the language form so a new one can be created			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			document.getElementById('sLanguage_ModuleMaker').selectedIndex = 0;
			document.getElementById('idLanguage_ModuleMaker').value = '+';
			document.getElementById('sPlaceholder_ModuleMaker').value = '';
			document.getElementById('sLabel_ModuleMaker').value = '';
			document.getElementById('sTooltip_ModuleMaker').value = '';
			document.getElementById('sDescription_ModuleMaker').value = '';
			break;










		// Load the Saved Actions
		case "LoadActions":		// loads all the saved actions						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox					'2'			['']
// REMOVED 2025/06/11 - these objects need to be disabled when the module changes (since they are only enabled by manipulating the actions)
//			if (document.getElementById('idModules_ModuleMaker').selectedIndex == 1) {
	// MOVED BELOW 2025/07/18
	//			document.getElementById('sParameters_ModuleMaker').className += ' disabled';
	//			document.getElementById('sParameters_ModuleMaker').disabled = true;
	//			document.getElementById('sDataType_ModuleMaker').className += ' disabled';
	//			document.getElementById('sDataType_ModuleMaker').disabled = true;
	//			document.getElementById('sDefault_ModuleMaker').className += ' disabled';
	//			document.getElementById('sDefault_ModuleMaker').disabled = true;
	//			document.getElementById('idParameters_ModuleMaker').className += ' disabled';
	//			document.getElementById('idParameters_ModuleMaker').disabled = true;
	//			document.getElementById('objParameterUp_ModuleMaker').className += ' disabled';
	//			document.getElementById('objParameterUp_ModuleMaker').disabled = true;
	//			document.getElementById('objParameterDown_ModuleMaker').className += ' disabled';
	//			document.getElementById('objParameterDown_ModuleMaker').disabled = true;
	//			document.getElementById('objParameterNew_ModuleMaker').className += ' disabled';
	//			document.getElementById('objParameterNew_ModuleMaker').disabled = true;
	//			document.getElementById('objParameterSave_ModuleMaker').className += ' disabled';
	//			document.getElementById('objParameterSave_ModuleMaker').disabled = true;

	//			document.getElementById('sAPI_ModuleMaker').value = '';
	//			document.getElementById('sHeader_ModuleMaker').value = '';
//			}

			// do NOT process this function if 'Select...' or 'New' was selected from the list
//			if (document.getElementById('idModules_ModuleMaker').selectedIndex < 2) {
//alert('NOT loading actions since module index < 2');
// return false; }
//alert('loading actions; arguments count |'+arguments.length+'|');

	// MOVED 2025/03/26 - moved into the 'success' section of this function so that this change only occurs upon success
	//		// if the active element is the Objects <select>, then 
	//		if (document.getElementById('idTabs_ModuleMaker') == document.activeElement || document.getElementById('idObjects_ModuleMaker') == document.activeElement) {
	//			// remove any saved custom functions
	//			document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
	//			// reset the pre-defined javascript events
	//			ModuleMaker('AdjustForm',null,null,null,'events');
	//		}

			// default value assignments
			if (arguments.length < 2) { arguments[1] = ''; }
			if (arguments.length < 3) { arguments[2] = ''; }
			if (arguments.length < 4) { arguments[3] = ''; }

// UPDATED - 2025/07/21
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

			var sIndex = (arguments.length < 4) ? '' : arguments[3];

			var sQuery = '';	// used to indicate which table (modules or objects) and record (id) to load

			var oModules = document.getElementById('idModules'+sIndex+'_ModuleMaker');
			var oTabs = document.getElementById('idTabs'+sIndex+'_ModuleMaker');
			var oObjects = document.getElementById('idObjects'+sIndex+'_ModuleMaker');
			var oActions = document.getElementById('idActions'+sIndex+'_ModuleMaker');
			var oCreate = document.getElementById('sActions_ModuleMaker');

			// reset/clear form objects back to defaults
			document.getElementById('idActions_ModuleMaker').selectedIndex = 0;				// reset the Actions to 'Select...'
			document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';				// erase any Action Functions present from a prior selection	NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
			document.getElementById('sScript_ModuleMaker').selectedIndex = 0;				// reset the Action Script to 'Javascript'

			// reset/clear this listbox back to defaults
			oActions.selectedIndex = 0;									//   reset the Objects to 'Select...'
			oActions.options.length = (sIndex == '') ? 2 : 1;						//   erase any Objects from a prior Tabs selection

			// if we're adjusting the 'Modules' or 'Objects' listbox on the 'Code' tab (and not the 'Design' tab), then..
			if (sIndex == '') {
				// en/disable the associated objects
				var bDisabled = ((oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) || (oModules.selectedIndex > 1 && oObjects.selectedIndex > 1)) ? false : true;
//if (bDisabled)
//	{ var sObjects = new Array('idActions_ModuleMaker','sAPI_ModuleMaker'); }
//else
				var sObjects = new Array('idActions'+sIndex+'_ModuleMaker');


				for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}

				// hide the action events if only a Module is selected (since those are for objects only)
				if (oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) {
					document.getElementById('ogEvents_ModuleMaker').style.display = 'none';
					document.getElementById('ogFunctions_ModuleMaker').style.display = 'block';
				} else if (oModules.selectedIndex > 1 && oObjects.selectedIndex > 1) {
					document.getElementById('ogEvents_ModuleMaker').style.display = 'block';
					document.getElementById('ogFunctions_ModuleMaker').style.display = 'none';
				}
			}

// MOVED 2025/08/11
//			// do a 'waterfall' event to en/disable the subsequent form objects
//			ModuleMaker('LoadAction',null,'idActions_ModuleMaker');

			if (oModules.selectedIndex < 2) {
				// do a 'waterfall' event to en/disable the subsequent form objects
				ModuleMaker('LoadAction',null,'idActions_ModuleMaker');			// WARNING: this MUST come here instead of above (as usual) since there was a race condition during the initial loading
				return false;
			}
//alert('loading actions!');



			if (oObjects.selectedIndex > 1)							// if the objects listbox is NOT "Select..." or "New", then...
				{ sQuery = ',&sTable=Objects&fkObjects=' + oObjects.value; }		//    we need the actions for this object
			else
				{ sQuery = ',&sTable=Modules&fkModules=' + oModules.value; }		// otherwise it is an API for the module

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=actions&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sQuery,'','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=actions&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sQuery,'','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)'+sQuery,'',function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadActions":		// success!
		   // arguments[2]		[string] the index of the listbox
			// lets clear any existing values
			// reset the pre-defined javascript events
			ModuleMaker('AdjustForm',null,null,null,'events');
			// remove any saved custom functions
			document.getElementById('ogFunctions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)

			var bFound = false;
			var A = XML.getElementsByTagName("action");
			for (var i=0; i<A.length; i++) {						// add all the modules currently installed to the last listbox
				if (document.getElementById('idObjects_ModuleMaker').selectedIndex > 1 && A[i].getAttribute('sName').substring(0,2) == 'on') {		// if an Object is selected -AND- the iterated returned action name starts with 'on', then...
					bFound = false;							// (re)set the variable value
					for (var j=2; j<15; j++) {					//    lets check if it's one of the pre-defined events
						if (document.getElementById('idActions'+arguments[2]+'_ModuleMaker').options[j].value == A[i].getAttribute('sName')) {
							Listbox('OptionClass','idActions'+arguments[2]+'_ModuleMaker','add','data',A[i].getAttribute('sName'),'value');
//							ListReplace('idActions'+arguments[2]+'_ModuleMaker',A[i].getAttribute('id'),'','value',A[i].getAttribute('sName'),0,0,0);	// replace the predefined javascript event <option value> with it's database row id
//							Listbox('ReplaceOption','idActions'+arguments[2]+'_ModuleMaker',A[i].getAttribute('id'),A[i].getAttribute('sName'),A[i].getAttribute('sName'),'value');	// replace the predefined javascript event <option value> with it's database row id
							Listbox('ReplaceOption','idActions'+arguments[2]+'_ModuleMaker',A[i].getAttribute('id'),document.getElementById('idActions'+arguments[2]+'_ModuleMaker').options[j].text,A[i].getAttribute('sName'),'value');	// replace the predefined javascript event <option value> with it's database row id
							bFound = true;
							break;
						}
					}
					if (bFound) { continue; }
				}
				// if we've made it down here, then we need to add a custom function to the listbox
				Listbox('AddOption','idActions'+arguments[2]+'_ModuleMaker', A[i].getAttribute('id'), A[i].getAttribute('sName'), 'Functions');
			}

			// WARNING: this MUST come here instead of above (as usual) since there was a race condition during the initial loading
			// do a 'waterfall' event to en/disable the subsequent form objects
			ModuleMaker('LoadAction',null,'idActions_ModuleMaker');
			break;




		// Load the Saved Actions
		case "LoadActions2":		// loads all the saved actions for the order-of-operations listbox	EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] the index of the listbox					'2'
			var sIndex = (arguments.length < 3) ? '' : arguments[2];
			var sQuery = '&sTable=Modules';	// used to indicate which table (modules or objects) and record (id) to load
			    sQuery += '&fkModules=' + document.getElementById('idModules'+sIndex+'_ModuleMaker').value;
			    sQuery += '&sScript=' + document.getElementById('sScript_ModuleMaker').value;

			// we must use this 'if' so that LoadOperation() can work successfully
			if (document.getElementById('idOperations_ModuleMaker').selectedIndex == -1) { ModuleMaker('ToggleOperation'); }

			// do NOT process this function if 'Select...' or 'New' was selected from the list
			if (document.getElementById('idModules'+sIndex+'_ModuleMaker').selectedIndex < 1) {
//alert('NOT loading actions since module index < 2');
				document.getElementById('idActions2_ModuleMaker').options.length = 0;		// erase any associated actions
				return false;
			}
//alert('loading actions2; arguments count |'+arguments.length+'|');
			// remove any saved custom functions
//			document.getElementById('ogActions_ModuleMaker').innerHTML = '';		// NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
			document.getElementById('idActions'+sIndex+'_ModuleMaker').options.length = 0;

			if (document.getElementById('idModules'+sIndex+'_ModuleMaker').selectedIndex == 1) {	// if 'Predefined' was selected, then...
				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Custom', 'Custom');
				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Load', 'Load');
				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Save', 'Save');
				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Delete', 'Delete');
				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Disable', 'Disable');
// VER2 - maybe incorporate a 'complete' and 'action-only' (e.g. not doing validate, loading user account, etc) version of these
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Load', 'Load Only');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Save', 'Save Only');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Delete', 'Delete Only');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'Disable', 'Disable Only');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'LOAD', 'Load Complete');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'SAVE', 'Save Complete');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'DELETE', 'Delete Complete');
//				Listbox('AddOption','idActions'+sIndex+'_ModuleMaker', 'DISABLE', 'Disable Complete');
				ModuleMaker('s_'+sAction,Callback);						// make this call so that LoadOperation() can still have callbacks
				return true;
			}

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=actions&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sQuery,'','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=actions&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sQuery,'','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1].replace(/[0-9]/g,'')+'<,(sUsername),(sSessionID),'+sQuery,'',function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadActions2":		// success!
		   // arguments[2]		[string] the index of the listbox
//alert('success actions2 |'+arguments[2]+'|');
			if (arguments.length > 2) {						// if this was natively called (instead of being called by LoadOperation() [since we need to be able to perform callbacks])
				var A = XML.getElementsByTagName("action");
				for (var i=0; i<A.length; i++) {				// add all the modules currently installed to the last listbox
					// do NOT add the iterating Action in this listing that is currently selected as the selected 'Actions'
					if (A[i].getAttribute('id') == document.getElementById('idActions_ModuleMaker').value) {
//alert('skipping the |'+A[i].getAttribute('sName')+'| action because it is selected as the Actions');
continue; }
//alert('adding |'+A[i].getAttribute('sName')+'|');
//				Listbox('AddOption','idActions'+arguments[2]+'_ModuleMaker', A[i].getAttribute('id'), A[i].getAttribute('sName'), 'Saved');
					Listbox('AddOption','idActions'+arguments[2]+'_ModuleMaker', A[i].getAttribute('id'), A[i].getAttribute('sName'));
				}
			}
			break;




		// Load the Selected Action
		case "LoadAction":		// loads the selected action						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
			// do NOT process this function if 'Select...' or 'New' was selected from the list
//			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2) { return false; }

			var oModules = document.getElementById('idModules_ModuleMaker');
			var oTabs = document.getElementById('idTabs_ModuleMaker');
			var oObjects = document.getElementById('idObjects_ModuleMaker');
			var oActions = document.getElementById('idActions_ModuleMaker');
			var oCreate = document.getElementById('sActions_ModuleMaker');
			var oScript = document.getElementById('sScript_ModuleMaker');

			// prevent erroneous selection
			if (oObjects.selectedIndex > 1 && oActions.selectedIndex == 1) {
				Project(_sProjectUI,'fail',"Javascript events can not be added.");
				oActions.selectedIndex = 0;
				// WARNING: do NOT exit here since we need the object enable/disable code to run below
			}

			// reset/clear form objects back to defaults
			document.getElementById('sHeader_ModuleMaker').value = '';					// erase any Action Code value from a prior selection
			document.getElementById('idHeader_ModuleMaker').value = '+';					// reset to indicate a new header needs to be created in the DB

			// en/disable the associated objects
	// UPDATED 2025/08/09 - to include a header for the module/library itself instead of just each Action
	//		var bDisabled = (oActions.selectedIndex > 1) ? false : true;
	//		if (! bDisabled && oActions.selectedIndex < Listbox('CountOptions',oActions,'Events')+1)
// UPDATED 2025/07/26 - we're now going to use the API textbox for the code entry since it's a single line
//				{ var sObjects = new Array('objSaveCode_ModuleMaker','sHeader_ModuleMaker'); }
	//			{ var sObjects = new Array('objSaveCode_ModuleMaker','sAPI_ModuleMaker'); }
	//		else
	//			{ var sObjects = new Array('sScript_ModuleMaker','objSaveCode_ModuleMaker','sAPI_ModuleMaker','sHeader_ModuleMaker'); }
//			var bDisabled = ((oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) || (oObjects.selectedIndex > 1 && oActions.selectedIndex > 1) || (! oActions.disabled && oActions.selectedIndex != 1)) ? false : true;
//			var bDisabled = ((oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) || (! oObjects.disabled && oObjects.selectedIndex > 0) || (! oActions.disabled && oActions.selectedIndex != 1)) ? false : true;
			// if ONLY a Module/Library is selected -OR- a Module/Library Action is selected -OR- an Object javascript event is selected, then enable; disable otherwise
// UPDATED 2025/08/23
//			var bDisabled = ((oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) || (oObjects.selectedIndex == 0 && ! oActions.disabled && oActions.selectedIndex != 1) || (oActions.selectedIndex != 0 && oActions.selectedIndex < Listbox('CountOptions',oActions,'Events')+1)) ? false : true;
//			var bDisabled = (oActions.selectedIndex != 0) ? false : true;
			// if only a Module is selected -OR- a Javascript event is selected
			var bDisabled = ((oModules.selectedIndex > 1 && oTabs.selectedIndex == 0) || (oModules.selectedIndex > 1 && oObjects.selectedIndex > 1 && oActions.selectedIndex > 1)) ? false : true;

			// if NO Action is selected, then... (we need to enable saving the file header for the selected module)
			if (oModules.selectedIndex > 1 && oTabs.selectedIndex == 0 && oActions.selectedIndex == 0) {
				// disable the API textbox
				let oAdjust = document.getElementById('sAPI_ModuleMaker');
				oAdjust.disabled = true;
				oAdjust.className = oAdjust.className+' disabled';

				 var sObjects = new Array('sScript_ModuleMaker','objSaveCode_ModuleMaker','sHeader_ModuleMaker');
			// if "New..." custom Module/Library Action is selected (NOTE: attempts at new JS Events are cancelled above)
			} else if (oModules.selectedIndex > 1 && oActions.selectedIndex == 1) {
				// disable the API textbox
				let oAdjust = document.getElementById('sAPI_ModuleMaker');
				oAdjust.disabled = true;
				oAdjust.className = oAdjust.className+' disabled';

				// disable the 'Save' button
				oAdjust = document.getElementById('objSaveCode_ModuleMaker');
				oAdjust.disabled = true;
				oAdjust.className = oAdjust.className+' disabled';

				 var sObjects = new Array('sScript_ModuleMaker','sHeader_ModuleMaker');
			// if an existing Module/Library custom Action is selected
			} else if (oModules.selectedIndex > 1 && oTabs.selectedIndex == 0 && oActions.selectedIndex > 1)
				{ var sObjects = new Array('sScript_ModuleMaker','objSaveCode_ModuleMaker','sAPI_ModuleMaker','sHeader_ModuleMaker'); }
			// if an Object Javascript event is selected (saved or unsaved)				   NOTE: the sAPI_ModuleMaker textbox becomes the input for the JS code (since it needs to be concise)
			else if (oObjects.selectedIndex > 1 && oActions.selectedIndex > 1)
				{ var sObjects = new Array('objSaveCode_ModuleMaker','sAPI_ModuleMaker'); }
			// otherwise we need to disable everything
			else { var sObjects = new Array('sScript_ModuleMaker','objSaveCode_ModuleMaker','sAPI_ModuleMaker','sHeader_ModuleMaker'); }

			// NOTE: the sAPI textbox also gets disabled in LoadParameters if PHP is selected as the script language

			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// toggle the 'Create Module' inputs depending on the Modules selection
			oCreate.value = '';
			oCreate.style.display = (oActions.selectedIndex == 1) ? 'block' : 'none';
			if (oActions.selectedIndex < 2) {							// if 'Select...' or 'New...' is selected
				oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
				oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
				if (oActions.selectedIndex == 0) {
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				} else if (oActions.selectedIndex == 1) {
					oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
				}
// UPDATED 2025/08/23
//			} else if (oActions.selectedIndex > 1) {
			} else if (oActions.selectedIndex > Listbox('CountOptions',oActions,'Events')+1 || oActions.options[oActions.selectedIndex].className.search(/ data/) > -1) {	// if a custom Action -OR- saved JS event is selected
				oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
				oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
				oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
			} else {										// if a UNSAVED JS event was selected (in case a saved one was previously selected)
				oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
			}

			ModuleMaker('LoadParameters');
			ModuleMaker('LoadOperations');
			ModuleMaker('ToggleParameter');
			ModuleMaker('ToggleOperation');

//alert('pre loading action |'+oActions.selectedIndex+'|'+(Listbox('CountOptions',oActions,'Events')+1)+'|'+isNaN(oActions.value)+'|');
//			if (oActions.selectedIndex < 2 || isNaN(oActions.value)) { return false; }		// exit if no Actions are selected -OR- an UNSAVED javascript Action was selected
// UPDATED 2025/07/30
//			if (oActions.selectedIndex < 2 || oActions.selectedIndex > Listbox('CountOptions',oActions,'Events')+1 || isNaN(oActions.value)) {
// UPDATED 2025/08/09 - the 0 index means to load the header code of the module itself
//			if (oActions.selectedIndex < 2 || isNaN(oActions.value)) {
			// if Modules = 'Select...' or 'New...'  -OR-  a Module is selected, but not any Objects are  -OR-  an Object is, but no Actions  -OR-  Actions = 'Select...' or 'New...'  -OR-  and UNSAVED Javascript event is selected
			if (oModules.selectedIndex < 2 || (oTabs.selectedIndex > 0 && oObjects.selectedIndex == 0) || (oObjects.selectedIndex > 0 && oActions.selectedIndex < 2) || oActions.selectedIndex < 2 || isNaN(oActions.value)) {
//alert('exiting loading action - select,new,custom -OR- unsaved');
oCreate.focus();
 return false; }		// exit if no Actions are selected -OR- a non-Javscript event was selected -OR- an UNSAVED javascript Action was selected

//alert('loading action');

			// default value assignments
			if (arguments.length < 2) { arguments[1] = ''; }
			if (arguments.length < 3) { arguments[2] = ''; }

// UPDATED - 2025/07/21
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
//alert('oClicked |'+oClicked+'|');

// REMOVED 2025/08/23
//			var sScript = (document.getElementById('sHeader_ModuleMaker').disabled == true) ? 'JS' : 'Header'+oScript.value;
			var sType = (document.getElementById('sHeader_ModuleMaker').disabled == true) ? 'Event' : 'Header';
//alert('sScript |'+sScript+'|');
// LEFT OFF - escape any quote (" > \") if the language is javascript and it's a pre-defined event (e.g. onMouseClick)

//alert('loading the action |'+document.getElementById('idActions_ModuleMaker').value+'|');
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=action&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idActions_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=action&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idActions_ModuleMaker').value+'&sScript='+document.getElementById('sScript_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=action&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idActions_ModuleMaker').value+'&sScript='+document.getElementById('sScript_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/30
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idActions_ModuleMaker').value+'&sScript='+document.getElementById('sScript_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);});
// UPDATED 2025/08/23
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idModules='+document.getElementById('idModules_ModuleMaker').value+'&idActions='+document.getElementById('idActions_ModuleMaker').value+'&sScript='+sScript,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idModules='+document.getElementById('idModules_ModuleMaker').value+'&idActions='+document.getElementById('idActions_ModuleMaker').value+'&sScript='+document.getElementById('sScript_ModuleMaker').value+'&sType='+sType,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);});
			break;
		case "s_LoadAction":		// success!
//alert('success in loading the action!');
			var A = XML.getElementsByTagName("action").item(0);
//			Listbox('SelectOption','sScript_ModuleMaker',A.getAttribute("sScript"));
//			document.getElementById('sAPI_ModuleMaker').value = A.getAttribute("sAPI");
// UPDATED 2025/07/26
//			if (A.firstChild) { document.getElementById('sHeader_ModuleMaker').value = A.firstChild.data; }
//			else { document.getElementById('sHeader_ModuleMaker').value = ''; }
if (document.getElementById('sHeader_ModuleMaker').disabled == true) {			// if we just saved a Javascript event, then...
//alert('top');
			if (A.firstChild) { document.getElementById('sAPI_ModuleMaker').value = A.firstChild.data; }
			else { document.getElementById('sAPI_ModuleMaker').value = ''; }
} else {				// otherwise we saved a non-Javascript event, so...
//alert('btm |'+document.getElementById('sScript_ModuleMaker').value+'|');
//alert(A.getAttribute('fkCode_Header'+document.getElementById('sScript_ModuleMaker').value));
			if (A.firstChild) {
//alert('top2');
 document.getElementById('sHeader_ModuleMaker').value = Security('undoXML',A.firstChild.data); }
			else {
//alert('btm2');
 document.getElementById('sHeader_ModuleMaker').value = ''; }

			// if the returned DB record id for the header is not 0 (e.g. there was a prior value), then store its value, otherwise leave it as '+'
			if (A.getAttribute('fkCode_Header'+document.getElementById('sScript_ModuleMaker').value) != '0')
				{ document.getElementById('idHeader_ModuleMaker').value = A.getAttribute('fkCode_Header'+document.getElementById('sScript_ModuleMaker').value); }
}
			// make an adjustment to the Parameters section if this is ONLY php (since it can have functions with parameters too and not just the backend to Javascript Actions)
			if (document.getElementById('sScript_ModuleMaker').value == 'PHP' && A.getAttribute('fkCode_HeaderJS') == '0' && A.getAttribute('fkCode_HeaderPHP') != '0') {
				Project(_sProjectUI,'succ',"Enabling parameters for PHP functions.");
				ModuleMaker('LoadParameters','','',true);
			}
			break;
		case "f_LoadAction":		// failure!
//alert('failure...');
			// if the user has selected a SAVED record (and not an UNSAVED pre-defined javascript event - which should NOT display anything), then we need to display a message to the user!
			if (! isNaN(document.getElementById('idActions_ModuleMaker').value)) { Ajax('failure'); }
			break;




		// Save the New Action
		case "SaveAction":		// saves the newly entered action					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idModules_ModuleMaker').selectedIndex < 2) {
//				MESSAGE="You must select a module before saving an action.";
				Project(_sProjectUI,'fail',"You must select a module before saving an action.");
				return false;
			}
//			if (document.getElementById('idActions_ModuleMaker').selectedIndex == 1 && document.getElementById('sActions_ModuleMaker').value == '') {
			if (document.getElementById('sActions_ModuleMaker').value == '' && document.getElementById('sActions_ModuleMaker').style.display == 'block') {
//				MESSAGE="You must enter a name before saving or updating an action.";
				Project(_sProjectUI,'fail',"You must enter a name before saving or updating an action.");
				return false;
			}
			if (document.getElementById('idActions_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idActions_ModuleMaker',document.getElementById('sActions_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"An action with that name already exists.");
				return false;
			}
			if (document.getElementById('idActions_ModuleMaker').selectedIndex > 1 && document.getElementById('sActions_ModuleMaker').style.display == 'none' && document.getElementById('sActions_ModuleMaker').parentNode.getElementsByClassName('save')[0].style.display == 'block') {
//alert('exiting since textbox is NOT shown');
				return true;
			}
//			if (document.getElementById('sAPI_ModuleMaker').value == '') {
//				MESSAGE="You must enter an API value before saving an action.";
//				Project(_sProjectUI,'fail');
//				return false;
//			}
			if (document.getElementById('sHeader_ModuleMaker').disabled == false && document.getElementById('sHeader_ModuleMaker').value == '') {
//				MESSAGE="You must enter code before saving an action.";
				Project(_sProjectUI,'fail',"You must enter the code header before saving an action.");
				return false;
			}
			if (! Security('Validate','sActions_ModuleMaker','a-zA-Z0-9_','Action Name')) { return false; }


// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var sTable = '';	// used to indicate which table (modules or objects) does this action belong to
			var oObjects = document.getElementById('idObjects_ModuleMaker');

			if (oObjects.selectedIndex > 1) { sTable = ',&sTable=Objects'; }		// if the objects listbox is NOT "Select..." or "New", then this action needs to be applied to that object
			else { sTable = ',&sTable=Modules'; }						// otherwise it is an API for the module

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=action&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sTable,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=action&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sTable,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)'+sTable,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_SaveAction":
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// send a notification to the user
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				var oActions = document.getElementById('idActions_ModuleMaker');
// UPDATED 2025/04/23
//				if (oActions.selectedIndex > 1 && oActions.selectedIndex < 15) {	//    if the user selected a pre-defined Javscript event (e.g. onLoad), then...
				if (oActions.selectedIndex > 1 && oActions.selectedIndex < (Listbox('CountOptions',oActions,'Events')+2)) {	//    if the user selected a pre-defined Javscript event (e.g. onLoad), then...
//alert('updating a predefined javascript event');
//					ListReplace2(oActions,DATA['id'],'',0,0,0);			//       replace the predefined javascript event <option value> with it's database row id
					Listbox('ReplaceOption',oActions,DATA['id'],oActions.options[oActions.selectedIndex].text);	//       replace the predefined javascript event <option value> with it's database row id
					Listbox('OptionClass',oActions,'add','data');			//       add the 'data' class so the user knows this has a saved value
				} else {								//    otherwise we need to add a custom function
//alert('adding a new custom API');
					// add the new action to the listbox and select it
					Listbox('AddOption',oActions, DATA['id'], document.getElementById('sActions_ModuleMaker').value, 'Functions', '', true);
					document.getElementById('sActions_ModuleMaker').value = '';
					document.getElementById('sActions_ModuleMaker').style.display = 'none';
				}

				ModuleMaker('LoadAction',null,'idActions_ModuleMaker');			//   enable the appropriate form objects
//			} else {									// otherwise this is an UPDATE event, so...
			} else if (document.getElementById('sActions_ModuleMaker').style.display == 'block') {	// otherwise this is an UPDATE event (renaming Javascript function), so...
				// replace the old value with the new one
				Listbox('ReplaceOption','idActions_ModuleMaker',document.getElementById('idActions_ModuleMaker').value,document.getElementById('sActions_ModuleMaker').value);
				Listbox('ReplaceOption','idActions2_ModuleMaker',document.getElementById('idActions_ModuleMaker').value,document.getElementById('sActions_ModuleMaker').value,document.getElementById('idActions_ModuleMaker').value,'value');
				document.getElementById('sActions_ModuleMaker').value = '';
			}

			// update the rendering if the object is on the same tab as the one currently being rendered
// left off - to further restrict, we can check if the Header textbox is disabled (since we would only need to refresh javascript event code and not library code [which doesn't get run in the iframe])
			if (document.getElementById('idTabs_ModuleMaker').value == document.getElementById('idTabs3_ModuleMaker').value)
				{
alert('updating the render - saveaction');
 ModuleMaker('RenderLayout'); }


			if (! DATA.hasOwnProperty("id")) {						// if this is NOT a CREATION event (since that only entails saving the Action name), then...
				if (DATA.hasOwnProperty("fkCode_Header"+document.getElementById('sScript_ModuleMaker').value) != '0')
					{
//alert('storing the header id |'+DATA['fkCode_Header'+document.getElementById('sScript_ModuleMaker').value]+'|');
 document.getElementById('idHeader_ModuleMaker').value = DATA['fkCode_Header'+document.getElementById('sScript_ModuleMaker').value]; }
			}

// REMOVED 2025/07/30
if (1 == 0) {
			// if 'Javascript' is selected as the language -AND- a javascript event (e.g. onClick) has NOT been selected, then...
			if (document.getElementById('sScript_ModuleMaker').selectedIndex == 0 && ! Listbox('CheckOption','idActions_ModuleMaker',document.getElementById('idActions_ModuleMaker').options[document.getElementById('idActions_ModuleMaker').selectedIndex].text,'text','Events')) {
				ModuleMaker('AdjustForm',null,null,null,'API');

				document.getElementById('sParameters_ModuleMaker').className = document.getElementById('sParameters_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('sParameters_ModuleMaker').disabled = false;
				document.getElementById('sDataType_ModuleMaker').className = document.getElementById('sDataType_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('sDataType_ModuleMaker').disabled = false;
				document.getElementById('sDefault_ModuleMaker').className = document.getElementById('sDefault_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('sDefault_ModuleMaker').disabled = false;
				document.getElementById('idParameters_ModuleMaker').className = document.getElementById('idParameters_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idParameters_ModuleMaker').disabled = false;
				document.getElementById('objParameterUp_ModuleMaker').className = document.getElementById('objParameterUp_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objParameterUp_ModuleMaker').disabled = false;
				document.getElementById('objParameterDown_ModuleMaker').className = document.getElementById('objParameterDown_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objParameterDown_ModuleMaker').disabled = false;
				document.getElementById('objParameterNew_ModuleMaker').className = document.getElementById('objParameterNew_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objParameterNew_ModuleMaker').disabled = false;
				document.getElementById('objParameterSave_ModuleMaker').className = document.getElementById('objParameterSave_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objParameterSave_ModuleMaker').disabled = false;
			// if 'PHP' is selected as the language -OR- a javascript event (e.g. onClick) has been selected, then...
			} else if (document.getElementById('sScript_ModuleMaker').selectedIndex == 1 || Listbox('CheckOption','idActions_ModuleMaker',document.getElementById('idActions_ModuleMaker').options[document.getElementById('idActions_ModuleMaker').selectedIndex].text,'text','Events')) {
				document.getElementById('sParameters_ModuleMaker').className += ' disabled';
				document.getElementById('sParameters_ModuleMaker').disabled = true;
				document.getElementById('sDataType_ModuleMaker').className += ' disabled';
				document.getElementById('sDataType_ModuleMaker').disabled = true;
				document.getElementById('sDefault_ModuleMaker').className += ' disabled';
				document.getElementById('sDefault_ModuleMaker').disabled = true;
				document.getElementById('idParameters_ModuleMaker').className += ' disabled';
				document.getElementById('idParameters_ModuleMaker').disabled = true;
				document.getElementById('objParameterUp_ModuleMaker').className += ' disabled';
				document.getElementById('objParameterUp_ModuleMaker').disabled = true;
				document.getElementById('objParameterDown_ModuleMaker').className += ' disabled';
				document.getElementById('objParameterDown_ModuleMaker').disabled = true;
				document.getElementById('objParameterNew_ModuleMaker').className += ' disabled';
				document.getElementById('objParameterNew_ModuleMaker').disabled = true;
				document.getElementById('objParameterSave_ModuleMaker').className += ' disabled';
				document.getElementById('objParameterSave_ModuleMaker').disabled = true;
			}
}
//			oActions.selectedIndex = 0;

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idActions_ModuleMaker','sActions_ModuleMaker','actions');
			ModuleMaker('AdjustForm',null,'idActions_ModuleMaker','sActions_ModuleMaker','edited');

			// send a notification to the user
//			Project(_sProjectUI,'succ');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Language
		case "DisableAction":		// "deletes" (disables) the selected language				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2 || ! parseInt(document.getElementById('idActions_ModuleMaker').value)) {
//alert('not disabling due to invalid selection');
 return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=action&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+escape(document.getElementById('idActions_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=action&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+escape(document.getElementById('idActions_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+escape(document.getElementById('idActions_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableAction":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			var oActions = document.getElementById('idActions_ModuleMaker');
// UPDATED 2025/04/23
//			if (oActions.selectedIndex > 1 && oActions.selectedIndex < 15) {	// if the user selected a pre-defined Javscript event (e.g. onLoad), then...
			if (oActions.selectedIndex > 1 && oActions.selectedIndex < (Listbox('CountOptions',oActions,'Events')+2)) {	//    if the user selected a pre-defined Javscript event (e.g. onLoad), then...
				// reset the selected pre-defined javascript event
				ModuleMaker('AdjustForm',null,'idActions_ModuleMaker',null,'events');

				// modify the <option> class to indicate we no longer have a saved action for the javascript event
				Listbox('OptionClass',oActions,'delete','data');
			} else {								// otherwise it is a user-defined action, so...
				// delete the selected item from the list
			   	Listbox('RemoveOption',oActions);
			}

			// Waterfall the associated listboxes
//alert("refreshing main action");
			ModuleMaker('LoadAction',null,'idActions_ModuleMaker');			// we need to refresh the Action values for the main listbox set since we removed the Action above
			// we also need to refresh the Actions listing for the other object set to update their values that were NOT updated yet
			if (document.getElementById('idModules2_ModuleMaker').value == document.getElementById('idModules_ModuleMaker').value && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0) {
//alert("refreshing action2");
ModuleMaker('LoadActions2',null,'2');
			}

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
// UPDATED 2025/08/13
//			ModuleMaker('AdjustForm',null,'idActions_ModuleMaker','sActions_ModuleMaker','actions');
			ModuleMaker('AdjustForm',null,'idActions_ModuleMaker','sActions_ModuleMaker','edited');

// VER2 - this needs to only apply to javascript event actions since module/library actions aren't in the render
			// reload the rendering if the deleted group is in the group listing for the rendering
			if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - DisableAction');
				ModuleMaker('RenderLayout');
			}
			break;










		// Load the Saved Action Parameters
		case "LoadParameters":		// loads all the saved action parameters				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] the index of the listbox					'2'			['']
		   // arguments[3]		[boolean] an override to en/disable parameters for PHP functions	true			[false]
			// do NOT process this function if 'Select...' or 'New' was selected from the list -OR- an UNSAVED event has been selected
//			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2 || isNaN(document.getElementById('idActions_ModuleMaker').value)) {
//alert('NOT loading parameters since action index < 2 || a non-saved event has been selected');
// return false; }
			// default value assignments
			var sIndex = (arguments.length < 3) ? '' : arguments[2];
			var sOverride = (arguments.length < 4) ? false : arguments[3];


//alert('sindex |'+sIndex+'|');
			var oObjects = document.getElementById('idObjects'+sIndex+'_ModuleMaker');
			var oActions = document.getElementById('idActions'+sIndex+'_ModuleMaker');
			var oScript = document.getElementById('sScript_ModuleMaker');

			// reset/clear form objects back to defaults
			document.getElementById('sParameters_ModuleMaker').value = '';					// erase any Action Parameter Name from a prior selection
			document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;				// reset the Action Parameters Data Type to 'Select...'
			document.getElementById('sDefault_ModuleMaker').value = '';					// erase any Action Parameters Default Value from a prior selection
			document.getElementById('idParameters_ModuleMaker').length = 0;					// erase all Action Parameters from a prior selection
			document.getElementById('sAPI_ModuleMaker').value = '';						// erase any Action API value from a prior selection

			// if we're adjusting the 'Actions' listbox on the 'Code' tab (and not the 'Design' tab), then..
			// en/disable the associated objects
			var bDisabled = (document.getElementById('sScript_ModuleMaker').selectedIndex == 0 && oActions.selectedIndex > Listbox('CountOptions',oActions,'Events')+1) ? false : true;
			if (sOverride) { bDisabled = false; }
// UPDATED 2025/07/25
//			var sObjects = new Array('sParameters_ModuleMaker','sDataType_ModuleMaker','sDefault_ModuleMaker','idParameters_ModuleMaker','objParameterNew_ModuleMaker','objParameterSave_ModuleMaker','objParameterUp_ModuleMaker','objParameterDown_ModuleMaker','sAPI_ModuleMaker');
			if (oScript.selectedIndex == 0 && ! sOverride)							// if we're dealing with a Javascript selection (and the override is not passed), then...
// UPDATED 2025/09/01
//				{ var sObjects = new Array('sParameters_ModuleMaker','sDataType_ModuleMaker','sDefault_ModuleMaker','idParameters_ModuleMaker','objParameterNew_ModuleMaker','objParameterAdd_ModuleMaker','objParameterDel_ModuleMaker','objParameterUp_ModuleMaker','objParameterDown_ModuleMaker','objParameterSave_ModuleMaker'); }
				{ var sObjects = new Array('sParameters_ModuleMaker','sDataType_ModuleMaker','sDefault_ModuleMaker','idParameters_ModuleMaker','objParameterNew_ModuleMaker'); }
			else												// otherwise PHP was selected (or is the defining PHP functions), so we need to toggle the sAPI textbox too
// UPDATED 2025/09/01
//				{ var sObjects = new Array('sParameters_ModuleMaker','sDataType_ModuleMaker','sDefault_ModuleMaker','idParameters_ModuleMaker','objParameterNew_ModuleMaker','objParameterAdd_ModuleMaker','objParameterDel_ModuleMaker','objParameterUp_ModuleMaker','objParameterDown_ModuleMaker','objParameterSave_ModuleMaker','sAPI_ModuleMaker'); }
				{ var sObjects = new Array('sParameters_ModuleMaker','sDataType_ModuleMaker','sDefault_ModuleMaker','idParameters_ModuleMaker','objParameterNew_ModuleMaker','sAPI_ModuleMaker'); }

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			document.getElementById('sAPI_ModuleMaker').placeholder = (sOverride) ? 'PHP Function API' : 'Javascript Event Code';

			// exit if no Actions are selected -OR- an UNSAVED javascript Action was selected -OR- the 'PHP' Script was selected
			if ((oObjects.selectedIndex > 1 && oObjects.selectedIndex < Listbox('CountOptions',oActions,'Events')+1) || oActions.selectedIndex < 2 || isNaN(oActions.value) || (document.getElementById('sScript_ModuleMaker').selectedIndex == 1 && ! sOverride)) {
// LEFT OFF - the below isn't working anyways; also tried this in loadaction(?)
				if (oObjects.selectedIndex > 1 && oObjects.selectedIndex < Listbox('CountOptions',oActions,'Events')+1)
					{ document.getElementById('sAPI_ModuleMaker').onfocus="document.getElementById('sHeader_ModuleMaker').focus();"; }
				else
					{ document.getElementById('sAPI_ModuleMaker').onfocus=""; }
				return false;
			}
//alert('loading parameters');



// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=parameters&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID')),'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=parameters&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID')),'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)',oClicked,function(){ModuleMaker('s_'+sAction,Callback,sIndex);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_LoadParameters":	// success!
		   // arguments[2]		[string] the index of the listbox
// LEFT OFF - can we move other lines like the one below from the AdjustForm() function above into the various function calls like this?
			// lets clear any existing values
			document.getElementById('idParameters'+arguments[2]+'_ModuleMaker').options.length = 0;

			var P = XML.getElementsByTagName("parameter");
			for (var i=0; i<P.length; i++)					// add all the parameters currently associated with the action
				{ Listbox('AddOption','idParameters'+arguments[2]+'_ModuleMaker', P[i].getAttribute('id'), P[i].getAttribute('sName')); }

			// generate the API
			ModuleMaker('AdjustForm',null,null,null,'API');
			break;




		// Load the Selected Action Parameter
		case "LoadParameter":		// load the selected action parameter					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			// do NOT process this function if 'Select...' or 'New' was selected from the list -OR- an UNSAVED event has been selected
			if (document.getElementById('idParameters_ModuleMaker').selectedIndex == -1) {
//alert('NOT loading parameter since nothing has been selected');
 return false; }

// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=parameter&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idParameters_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idParameters_ModuleMaker').value,'',function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadParameter":	// success!
			var P = XML.getElementsByTagName("parameter");
			for (var i=0; i<P.length; i++) {					// add all the modules currently installed to the last listbox
				document.getElementById('sParameters_ModuleMaker').value = P[i].getAttribute('sName');
				Listbox('SelectOption','sDataType_ModuleMaker',P[i].getAttribute('sDataType'));
				document.getElementById('sDefault_ModuleMaker').value = P[i].getAttribute('sDefault');
			}
			ModuleMaker('ToggleParameter');
			break;




		// Save the New Action Parameter
		case "SaveParameter":		// saves the newly entered action parameter				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idHeader_ModuleMaker').value == '+') {
				Project(_sProjectUI,'fail',"You must enter a file header before adding parameters.");
				return false;
			}
//alert('DEBUG: exit...');
//return true;
			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2) {
//				MESSAGE="You must select an action before saving a parameter.";
				Project(_sProjectUI,'fail',"You must select an action before saving a parameter.");
				return false;
			}
			if (document.getElementById('sParameters_ModuleMaker').value == '' && document.getElementById('idParameters_ModuleMaker') == -1) {
//				MESSAGE="You must enter a parameter name before saving a parameter.";
				Project(_sProjectUI,'fail',"You must enter a parameter name before saving a parameter.");
				return false;
			}
			if (document.getElementById('sDataType_ModuleMaker').selectedIndex == 0 && document.getElementById('idParameters_ModuleMaker') == -1) {
//				MESSAGE="You must select a data type before saving a parameter.";
				Project(_sProjectUI,'fail',"You must select a data type before saving a parameter.");
				return false;
			}
			if (document.activeElement.id != 'objParameterSave_ModuleMaker' && Listbox('CheckOption','idParameters_ModuleMaker',document.getElementById('sParameters_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A parameter with that name already exists.");
				return false;
			}
			if (! Security('Validate','sParameters_ModuleMaker','a-zA-Z0-9_','Parameter Name')) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var sQuery = '&id='+document.getElementById('idParameters_ModuleMaker').value;	// so updates to parameters work correctly
			var nIndex = document.getElementById('idParameters_ModuleMaker').selectedIndex;	// so it can be passed to the success callback

// UPDATED 2025/06/01 - if no parameter is selected from the list (e.g. we are adding a new one)
//			if (document.getElementById('sParameters_ModuleMaker').value != '')
// UPDATED 2025/09/11
//			if (document.getElementById('idParameters_ModuleMaker').selectedIndex == -1)
			if (document.getElementById('idParameters_ModuleMaker').selectedIndex == -1 && document.activeElement.id == 'objParameterAdd_ModuleMaker')
				{ sQuery = '&nIndex='+document.getElementById('idParameters_ModuleMaker').options.length; }
			else if (document.activeElement.id == 'objParameterSave_ModuleMaker')
				{ Listbox('SelectOption','idParameters_ModuleMaker','*'); }

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=parameter&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sQuery,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=parameter&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sQuery,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback,nIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),'+sQuery,oClicked,function(){ModuleMaker('s_'+sAction,Callback,nIndex);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_SaveParameter":
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[number] the index of the originally selected parameter			*automatic*
			// send a notification to the user
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				// add the new parameter to the listbox and set 'Select...' as the selection
				Listbox('AddOption','idParameters_ModuleMaker', DATA['id'], document.getElementById('sParameters_ModuleMaker').value);
// MOVED 2025/06/01 - move above so it's universal to indicate the process was completed
//				// reset these objects
//				document.getElementById('sParameters_ModuleMaker').value = '';
//				document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
//				document.getElementById('sDefault_ModuleMaker').value = '';
			} else {									// otherwise we're UPDATING the values or parameter ordering, so...
				if (arguments[2] != -1) {						//   if the user was updating a parameter, then...
					document.getElementById('idParameters_ModuleMaker').selectedIndex = parseInt(arguments[2]);	// WARNING: we have to do this BEFORE editing <option> values!
					if (document.getElementById('sParameters_ModuleMaker').value != document.getElementById('idParameters_ModuleMaker').options[parseInt(arguments[2])].text)
						{ Listbox('ReplaceOption','idParameters_ModuleMaker',null,document.getElementById('sParameters_ModuleMaker').value); }
				}

				// reset these objects
				document.getElementById('idParameters_ModuleMaker').selectedIndex = -1;	//   de-select everything in the parameters listbox
				document.getElementById('idParameters_ModuleMaker').multiple = false;	//   turn off the multi-select
			}

			// reset these objects								NOTE: this MUST come below the 'AddOption' since it erases the values needed for that call
// UPDATED 2025/08/01
//			document.getElementById('sParameters_ModuleMaker').value = '';
//			document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
//			document.getElementById('sDefault_ModuleMaker').value = '';
			ModuleMaker('NewParameter');

			// Toggle the appropriate objects
			ModuleMaker('ToggleParameter');

			// generate the API
			ModuleMaker('AdjustForm',null,null,null,'API');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Action Parameter
		case "DisableParameter":	// "Delete" the selected parameter from the action			EXAMPLES
			if (document.getElementById('idParameters_ModuleMaker').selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select a parameter before removal.");
				return false;
			}

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idParameters_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableParameter":
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// delete the selected item from the list
		   	Listbox('RemoveOption','idParameters_ModuleMaker');

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// Reset the appropriate objects
			ModuleMaker('NewParameter');

			// Toggle the appropriate objects
			ModuleMaker('ToggleParameter');

			// generate the API
			ModuleMaker('AdjustForm',null,null,null,'API');
			break;




		// Reset the Parameter Form
		case "NewParameter":		// resets the parameter form so a new one can be created		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			document.getElementById('sParameters_ModuleMaker').value = '';
			document.getElementById('sDataType_ModuleMaker').selectedIndex = 0;
			document.getElementById('sDefault_ModuleMaker').value = '';
			document.getElementById('idParameters_ModuleMaker').selectedIndex = -1;

			ModuleMaker('ToggleParameter');
			break;




		// Toggles the Parameter Objects
		case "ToggleParameter":		// toggles the parameter objects					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			var oActions = document.getElementById('idActions_ModuleMaker');
			var oParameter = document.getElementById('sParameters_ModuleMaker');
			var oDataType = document.getElementById('sDataType_ModuleMaker');
			var oParameters = document.getElementById('idParameters_ModuleMaker');
			var oButton = document.getElementById('objParameterAdd_ModuleMaker');

			oButton.value = (oParameters.selectedIndex > -1) ? 'Update' : 'Create';

			var bDisabled;
			var sObjects;
			var bDisabled1 = (oParameters.selectedIndex > -1) ? false : true;
			var sObjects1 = new Array('objParameterUp_ModuleMaker','objParameterDown_ModuleMaker','objParameterSave_ModuleMaker');
			var bDisabled2 = (oActions.selectedIndex > 0 && ((oParameter.value != '' && oDataType.selectedIndex > 0) || oParameters.selectedIndex > -1)) ? false : true;
			var sObjects2 = new Array('objParameterAdd_ModuleMaker');
			var bDisabled3 = (oParameters.selectedIndex > -1) ? false : true;
			var sObjects3 = new Array('objParameterDel_ModuleMaker');

			for (let j=1; j<=3; j++) {									// cycle both sets above to enable one while disabling the other group
				bDisabled = eval('bDisabled'+j);
				sObjects = eval('sObjects'+j);
				for (let i=0; i<sObjects.length; i++) {						// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}
			}
			break;










		// Load the Saved Operations
		case "LoadOperations":		// loads all the saved order-of-operations for the selected operation	EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] the index of the listbox					'2'
			// do NOT process this function if 'Select...' or 'New' was selected from the list -OR- an UNSAVED event has been selected
//			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2 || isNaN(document.getElementById('idActions_ModuleMaker').options[document.getElementById('idActions_ModuleMaker').selectedIndex].value)) {
//alert('NOT loading operations since action index < 2 || a non-saved event has been selected');
// return false; }
//alert('loading operations; arguments count |'+arguments.length+'|');

			var sIndex = (arguments.length < 3) ? '' : arguments[2];

			var oActions = document.getElementById('idActions_ModuleMaker');

			// reset/clear form objects back to defaults
			document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;				// reset the Code selection to 'Select...'
//			document.getElementById('ogModules_ModuleMaker').innerHTML = '';				// erase any Code Modules present from a prior selection	NOTE: we need to do this instead of setting an 'options.length' value (which was causing blank lines)
			document.getElementById('idActions2_ModuleMaker').length = 0;					// erase the Code Actions from a prior selection
			document.getElementById('idOperations_ModuleMaker').length = 0;					// erase the Code Operations from a prior selection
			document.getElementById('ulOperations_ModuleMaker').innerHTML = '';				// reset the Action List of Operations from a prior selection

			// if we're adjusting the 'Actions' listbox on the 'Code' tab (and not the 'Design' tab), then..
			// en/disable the associated objects
//			var bDisabled = (oActions.selectedIndex > 1) ? false : true;
			var bDisabled = (oActions.selectedIndex > Listbox('CountOptions',oActions,'Events')+1) ? false : true;
// UPDATED 2025/09/01
//			var sObjects = new Array('idModules2_ModuleMaker','idActions2_ModuleMaker','idOperations_ModuleMaker','ulOperations_ModuleMaker','objOperationsNew_ModuleMaker','objOperationsAdd_ModuleMaker','objOperationsDel_ModuleMaker','objOperationsUp_ModuleMaker','objOperationsDown_ModuleMaker','objOperationsSave_ModuleMaker');
			var sObjects = new Array('idModules2_ModuleMaker','idActions2_ModuleMaker','idOperations_ModuleMaker','ulOperations_ModuleMaker','objOperationsNew_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

//			if (oActions.selectedIndex < 2) { return false; }
			if (oActions.selectedIndex < Listbox('CountOptions',oActions,'Events')+1) {
//alert('exiting loading operations');
 return false; }

//alert('loading operations');



// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=operations&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID')),'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=operations&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID')),'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,sIndex);},function(){ModuleMaker('timeout',Callback,sIndex);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)','',function(){ModuleMaker('s_'+sAction,Callback,sIndex);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_LoadOperations":	// success!
		   // arguments[2]		[string] the index of the listbox
//alert('success');
			var O = XML.getElementsByTagName("operation");
			for (var i=0; i<O.length; i++)					// add all the operations currently saved for the selected action
				{ Listbox('AddOption','idOperations'+arguments[2]+'_ModuleMaker', O[i].getAttribute('id'), O[i].getAttribute('sName'), '', '', false, true); }
//alert('done adding to the operations list');
			var oLI = '';
			var sAPI = '';
			var sType = '';
			var sPosition = '';
			var P = '';
			var I = XML.getElementsByTagName("item");
			for (var i=0; i<I.length; i++) {					// add all the operations currently saved for the selected action
				oLI = document.createElement("li");					// create a new <li> for the added operation

				P = I[i].getElementsByTagName("parameter");
//alert('returned API parameter count |'+P.length+'|'+I[i].getAttribute('sName')+'|');
				// if the length of the returned "code" is greater than 7 characters (load,save,delete), then it has to be custom
				if (P.length == 0) {						// if Custom code (e.g. Custom,Load,Save,Delete,Disable) was returned, then...
//alert('adding a predefined action');
					sAPI = '';								// (re)set these values
					sType = (I[i].firstChild.data.length > 7) ? 'Custom' : I[i].firstChild.data;
					sPosition = 'only';
					sAPI = ModuleMaker('RenderOperation',null,I[i].getAttribute('id'),sType,I[i].getAttribute('sName'),sPosition,I[i].firstChild.data);
				} else {
//alert('adding an API');
					sAPI = '';								// (re)set these values
					sType = 'API';
					sPosition = '';
					for (var j=0; j<P.length; j++) {					// add all the modules currently installed to the last listbox
						if (P.length == 1) { sPosition = 'only'; }
						else if (j == 0) { sPosition = 'first'; }
						else if (j == (P.length - 1)) { sPosition = 'last'; }
						else { sPosition = 'next'; }
//alert('calling RenderOperation ||'+I[i].getAttribute('id')+'|'+sType+'|'+I[i].getAttribute('sName')+'|'+sPosition+'|');
//alert('calling RenderOperation |'+P[j].getAttribute('id')+'|'+P[j].getAttribute('sName')+'|'+P[j].getAttribute('sDataType')+'|'+P[j].getAttribute('sDefault')+'|'+P[j].getAttribute('fkObjects')+'|'+P[j].getAttribute('sObject')+'|'+P[j].getAttribute('sValue')+'|');
						sAPI += ModuleMaker('RenderOperation',null,I[i].getAttribute('id'),sType,I[i].getAttribute('sName'),sPosition,{id:P[j].getAttribute('id'),sName:P[j].getAttribute('sName'),sDataType:P[j].getAttribute('sDataType'),sDefault:P[j].getAttribute('sDefault'),fkObjects:P[j].getAttribute('fkObjects'),sObject:P[j].getAttribute('sObject'),sValue:P[j].getAttribute('sValue')});
					}
				}
//alert('sAPI (op) |'+sAPI+'|');
				oLI.innerHTML = sAPI;
				document.getElementById('ulOperations_ModuleMaker').appendChild(oLI);			// add the new <li> to the order of operations box
			}
//alert('done adding to the operations listing!');
			break;




		// Load the Selected Operation
		case "LoadOperation":		// loads the saved 'bInline' value for the selected operation		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			if (document.getElementById('idOperations_ModuleMaker').selectedIndex == -1) { return false; }

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idOperations_ModuleMaker').value,'',function(){ModuleMaker('s_'+sAction,Callback,sIndex);});
			break;
		case "s_LoadOperation":		// success!
			var oModules = document.getElementById('idModules2_ModuleMaker');
			var oOperations = document.getElementById('idOperations_ModuleMaker');
			var bDisabled;

			ModuleMaker('ToggleOperation');

			switch(oOperations.options[oOperations.selectedIndex].text) {
				case 'Custom':
				case 'Load':
				case 'Save':
				case 'Delete':
				case 'Disable':
// VER2 - maybe incorporate a 'complete' and 'action-only' (e.g. not doing validate, loading user account, etc) version of these
//				case 'Load Only':
//				case 'Save Only':
//				case 'Delete Only':
//				case 'Disable Only':
//				case 'Load Complete':
//				case 'Save Complete':
//				case 'Delete Complete':
//				case 'Disable Complete':										// for any predefined operations...
					oModules.selectedIndex = 1;
					ModuleMaker('LoadActions2',"Listbox('SelectOption','idActions2_ModuleMaker','"+oOperations.options[oOperations.selectedIndex].text+"');",'2');
					bDisabled = false;
					break;
				default:
					Listbox('SelectOption',oModules,DATA['sName'],'text','Saved');
					ModuleMaker('LoadActions2',"Listbox('SelectOption','idActions2_ModuleMaker','"+DATA['fkActions']+"');",'2');
					bDisabled = true;
			}
			var sObjects = new Array('idModules2_ModuleMaker','idActions2_ModuleMaker');
			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			Listbox('SelectOption','idInline_ModuleMaker',DATA['bInline']);
			delete DATA['bInline'];
			break;




		// Save the Operation Action
		case "SaveOperation":		// saves the selected action to the operations <select> listing		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
		   // arguments[3]		[number] row id of the code <textarea> to update from <ulOperations>	1234
//if (arguments.length > 3) {
//	alert('DEBUG: has an ID! |'+arguments[3]+'|');
//} else {
//	alert('DEBUG: has NO id...');
//}
//return true;
			if (document.getElementById('idHeader_ModuleMaker').value == '+') {
				Project(_sProjectUI,'fail',"You must enter a file header before adding functions.");
				return false;
			}
//alert('DEBUG: exit...');
//return true;

			var oModules = document.getElementById('idModules2_ModuleMaker');
			var oActions = document.getElementById('idActions2_ModuleMaker');
			var oOperations = document.getElementById('idOperations_ModuleMaker');
// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var sQuery = '';

			if (arguments[2].id == 'objOperationsAdd_ModuleMaker' || arguments[2].id == 'objOperationsSave_ModuleMaker') {		// if the 'Add' or 'Save' button under the 'idOperations' listbox was clicked, then...
				// perform some safety checks
				if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2) {
					Project(_sProjectUI,'fail',"You must select an action before saving an operation.");
					return false;
				}
				if (oModules.selectedIndex == 0 && oOperations.selectedIndex == -1) {
					Project(_sProjectUI,'fail',"You must select a module before saving an operation.");
					return false;
				}

// UPDATED 2025/09/03
//				if (oModules.selectedIndex > 0) {			// if the user selected a module from the list, then they have added an operation
				if (arguments[2].id == 'objOperationsAdd_ModuleMaker') {					// if the user clicked the Add/Update button, then...
					// prevent pre-defined actions (that aren't 'Custom') being added to the list if any other operations are present (since they are the complete code from start to finish)
					if (oModules.selectedIndex == 1 && oActions.selectedIndex > 0 && oOperations.options.length > 0) {
						Project(_sProjectUI,'fail',"Pre-defined actions can not be added to an existing list of operations.");
						return false;
					}

					// prevent multiple primary pre-defined actions in the list (since we can't have a single action perform a load, save, delete, etc all in one)
// UPDATED 2025/09/18 - we actually need to check for any of these since Load,Save,Delete,Disable can NOT have custom code (or any other actions)
					//if (oModules.selectedIndex == 1 && oActions.selectedIndex > 0) {			// if a pre-defined action is selected -AND- it's not 'Custom', then...
					if (oModules.selectedIndex == 1) {							// if a pre-defined action is selected, then check if any existing one already exists in the list
						for (var j=0; j<oOperations.options.length; j++) {
							// NOTE: we start at 'i=1' to skip the 'Custom' <option>
							for (var i=1; i<oActions.options.length; i++) {
								if (oOperations.options[j].text == oActions.options[i].text) {
									//Project(_sProjectUI,'fail',"There can only be one primary pre-defined action in the list, which is currently \""+oOperations.options[j].text+"\".");
									Project(_sProjectUI,'fail',"There can only be one pre-defined action in the list, which is currently \""+oOperations.options[j].text+"\".");
									return false;
								}
							}
						}
					}


// RESTORED 2025/08/13 - this was changed because the built-in actions were moved from idModules2 to idActions2
//					if (document.getElementById('idActions2_ModuleMaker').selectedIndex < 6)		//   if a predefined action was selected, then...
					if (oModules.selectedIndex == 1)							//   if a predefined action was selected, then...
						{ sQuery = '&sTable=Code'; }							//      indicate we need to save code (or the action of Loading, Saving, Deleting, Disabling)
					else											//   otherwise a saved action was selected, so...
						{ sQuery = '&sTable=Actions'; }							//      indicate we need to store it's foreign key value
					if (oOperations.selectedIndex == -1)							//   if we're adding an operation, then...
						{ sQuery += '&nIndex='+oOperations.options.length; }				// store the order of operations index
					else											//   otherwise we're updating an operation, so...
						{ sQuery += '&nIndex='+oOperations.selectedIndex+'&id='+oOperations.value; }	//      indicate its index and which database row id of the operation to update
				} else { Listbox('SelectOption','idOperations_ModuleMaker','*'); }				// otherwise, the user has adjusted the order of operations, and needs that updated
			} else {									// otherwise a 'Save' button in the 'ulOperations' for a <textarea> code block was clicked
				sQuery = '&sTable=Code';						//   indicate we need to save code
				sQuery += '&id='+arguments[3];						//   indicate which database row id of the operation to update
			}
//alert('saving the operation');
//return true;
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=operation&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sQuery,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=operation&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sQuery,'formCode_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),'+sQuery,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_SaveOperation":
//alert('success!');
			// send a notification to the user
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
//alert('new operation adding to the list...');
				// add the new module to the listbox and set 'Custom' as the selection
// LEFT OFF - the 4th parameter below is throwing an error when updating the 'custom code' textarea
				Listbox('AddOption','idOperations_ModuleMaker', DATA['id'], document.getElementById('idActions2_ModuleMaker').options[document.getElementById('idActions2_ModuleMaker').selectedIndex].text, '', '', false, true);
				// reset these objects
				// NOTE: can't de-select 'idActions2' here since the 'AddOperation' function needs this value; it will be reset there
//				document.getElementById('idActions2_ModuleMaker').selectedIndex = 0;
//alert('adding the action to the <ul>; should still be orginal selection');
				// add the operation to the <ul>
				ModuleMaker('AddOperation',null,DATA['id']);
			} else {									// otherwise we're UPDATING the operations ordering, so...
				// reset these objects
//alert('saving any re-ordering within the list...');
//				document.getElementById('idActions2_ModuleMaker').selectedIndex = 0;	//   select the first option in the actions listbox
				document.getElementById('idOperations_ModuleMaker').selectedIndex = -1;	//   de-select any/all options in the listing
				document.getElementById('idOperations_ModuleMaker').multiple = false;	//   turn off the multi-select

				// Reset the appropriate objects
				ModuleMaker('NewOperation');						//   WARNING: this can not be moved below due to interference with 'AddOperation'

				// Toggle the appropriate objects
				ModuleMaker('ToggleOperation');
			}
//alert('done!');
			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
// MOVED 2025/08/13 - this had to be moved above since it was causing issues with AddOperation
//			ModuleMaker('NewOperation');
			break;




		// "Delete" the Operation Action
		case "DisableOperation":	// "Delete" the selected action from the operations <select> listing	EXAMPLES
			if (document.getElementById('idOperations_ModuleMaker').selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select an operation before removal.");
				return false;
			}

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idOperations_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableOperation":
			var oOperations = document.getElementById('ulOperations_ModuleMaker');
			var nIndex = document.getElementById('idOperations_ModuleMaker').selectedIndex;

			// send a notification to the user
			Project(_sProjectUI,'succ');

			// delete the selected item from the list
		   	Listbox('RemoveOption','idOperations_ModuleMaker');

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// Reset the appropriate objects
			ModuleMaker('NewOperation');

			// Toggle the appropriate objects
			ModuleMaker('ToggleOperation');

			// update the <ul> listing
			oOperations.removeChild(oOperations.childNodes[nIndex]);
			break;




		// Reset the Operation Form
		case "NewOperation":		// resets the operation form so a new one can be created		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;
			document.getElementById('idActions2_ModuleMaker').options.length = 0;
			document.getElementById('idOperations_ModuleMaker').selectedIndex = -1;
			document.getElementById('idInline_ModuleMaker').selectedIndex = 1;

			var bDisabled = false;
			var sObjects = new Array('idModules2_ModuleMaker','idActions2_ModuleMaker');
			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			ModuleMaker('ToggleOperation');
			break;




		// Toggles the Operation Objects
		case "ToggleOperation":		// toggles the operation objects					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			var bUpdate = false;
			var oActions = document.getElementById('idActions_ModuleMaker');
			var oModules = document.getElementById('idModules2_ModuleMaker');
			var oOperations = document.getElementById('idOperations_ModuleMaker');
			var oButton = document.getElementById('objOperationsAdd_ModuleMaker');

			if (document.activeElement == oModules) { oOperations.selectedIndex = -1; }
			if (document.activeElement == oOperations) { oModules.selectedIndex = 0; }

			if (oOperations.selectedIndex > -1) {
				switch(oOperations.options[oOperations.selectedIndex].text) {
					case 'Custom':
					case 'Load':
					case 'Save':
					case 'Delete':
					case 'Disable':
// VER2 - maybe incorporate a 'complete' and 'action-only' (e.g. not doing validate, loading user account, etc) version of these
//					case 'Load Only':
//					case 'Save Only':
//					case 'Delete Only':
//					case 'Disable Only':
//					case 'Load Complete':
//					case 'Save Complete':
//					case 'Delete Complete':
//					case 'Disable Complete':										// for any predefined operations...
						document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;
						document.getElementById('idActions2_ModuleMaker').options.length = 0;
						bUpdate = false;
						break;
					default:
						bUpdate = true;
				}
			}

			oButton.value = (oOperations.selectedIndex > -1 && bUpdate) ? 'Update' : 'Create';

			var bDisabled;
			var sObjects;
			var bDisabled1 = (oModules.selectedIndex > 1 || (oOperations.selectedIndex > -1 && bUpdate)) ? false : true;
			var sObjects1 = new Array('idInline_ModuleMaker');
			var bDisabled2 = (oOperations.selectedIndex > -1) ? false : true;
			var sObjects2 = new Array('objOperationsUp_ModuleMaker','objOperationsDown_ModuleMaker','objOperationsSave_ModuleMaker');
//			var bDisabled3 = (oActions.selectedIndex > 1 && oOperations.selectedIndex == -1 && ! bUpdate) ? false : true;
//			var sObjects3 = new Array('idModules2_ModuleMaker','idActions2_ModuleMaker');
			var bDisabled3 = (oModules.selectedIndex > 0 || (oOperations.selectedIndex > -1 && bUpdate)) ? false : true;
			var sObjects3 = new Array('objOperationsAdd_ModuleMaker');
			var bDisabled4 = (oOperations.selectedIndex > -1) ? false : true;
			var sObjects4 = new Array('objOperationsDel_ModuleMaker');

			for (let j=1; j<=4; j++) {									// cycle both sets above to enable one while disabling the other group
				bDisabled = eval('bDisabled'+j);
				sObjects = eval('sObjects'+j);
				for (let i=0; i<sObjects.length; i++) {						// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}
			}

			if (bDisabled1) { document.getElementById('idInline_ModuleMaker').selectedIndex = 1; }
			break;




		// Add the Operation Action
		case "AddOperation":		// supplement to 'SaveOperation', adds the same action to the <ul>	EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[number] the database row id of the operation just added		1234
			// do NOT process this function if 'Select...' or 'New' was selected from the list
			if (document.getElementById('idActions_ModuleMaker').selectedIndex < 2) { return false; }

			if (document.getElementById('idModules2_ModuleMaker').selectedIndex == 1) {		// if a predefined action was selected (custom, load, save, delete), then...
//alert('adding a predefined action to the operations list 2');
				var oLI = document.createElement("li");					// create a new <li> for the added operation
// UPDATED 2025/07/31
//				oLI.innerHTML = ModuleMaker('r_'+sAction,Callback,arguments[2],document.getElementById('idActions2_ModuleMaker').value);	//   then skip loading and parameters and go directly to the 'render' portion of this function
				oLI.innerHTML = ModuleMaker('RenderOperation',Callback,arguments[2],document.getElementById('idActions2_ModuleMaker').value,null,null,"// Enter The Custom Code...");	//   then skip loading the parameters and go directly to the 'render' portion of this function
				document.getElementById('ulOperations_ModuleMaker').appendChild(oLI);			// add the new <li> to the order of operations box
				ModuleMaker('NewOperation');
				return true;
			}

// UPDATED 2025/08/13 - the 'id' appears to only be able TO BE an Action id, so...
//			var id = (document.getElementById('idModules_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idObjects_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error
var id = document.getElementById('idActions2_ModuleMaker').value;
			var nRow = arguments[2];
//alert('adding the operation |'+document.getElementById('idActions2_ModuleMaker').value+'|');
// LEFT OFF - do we need to pass 'formCode' below?
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=parameters&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id,'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,arguments[2]);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,arguments[2]);},function(){ModuleMaker('timeout',Callback,arguments[2]);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=parameters&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id,'formCode_ModuleMaker','','','','',function(){ModuleMaker('s_'+sAction,Callback,arguments[2]);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,arguments[2]);},function(){ModuleMaker('timeout',Callback,arguments[2]);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!load!,>parameters<,(sUsername),(sSessionID),&id='+id,'',function(){ModuleMaker('s_'+sAction,Callback,nRow);},null,null,null,'formCode_ModuleMaker');
			break;
		case "s_AddOperation":		// success!
		   // Callback			[string][function] a callback function for a successful operation
		   // arguments[2]		[number] the database row id of the operation just added
//alert('success in adding the operation!');
// left off - P is not getting populated
			var P = XML.getElementsByTagName("parameter");
			var oLI = document.createElement("li");					// create a new <li> for the added operation
			var oAPI = document.getElementById('idActions2_ModuleMaker');
			var sAPI = '';
			var sPosition = '';
			for (var i=0; i<P.length; i++) {					// add all the modules currently installed to the last listbox
//alert('iterating the parameter |'+P[i].getAttribute('sName')+'|')
				if (P.length == 1) { sPosition = 'only'; }
				else if (i == 0) { sPosition = 'first'; }
				else if (i == (P.length - 1)) { sPosition = 'last'; }
				else { sPosition = 'next'; }
				sAPI += ModuleMaker('RenderOperation',null,arguments[2],oAPI.value,oAPI.options[oAPI.selectedIndex].text,sPosition,{id:P[i].getAttribute('id'),sName:P[i].getAttribute('sName'),sDataType:P[i].getAttribute('sDataType'),sDefault:P[i].getAttribute('sDefault'),fkObjects:P[i].getAttribute('fkObjects'),sObject:P[i].getAttribute('sObject'),sValue:P[i].getAttribute('sValue')});
			}
//alert('sAPI |'+sAPI+'|');
			oLI.innerHTML = sAPI;
			document.getElementById('ulOperations_ModuleMaker').appendChild(oLI);			// add the new <li> to the order of operations box
//alert('sAPI:\n'+sAPI);
			// reset these objects
// UPDATED 2025/08/13
//			document.getElementById('idModules2_ModuleMaker').selectedIndex = 0;
//			document.getElementById('idActions2_ModuleMaker').selectedIndex = -1;
//			document.getElementById('idActions2_ModuleMaker').options.length = 0;
			ModuleMaker('NewOperation');
			break;




		// Populate the Operation Parameter
		case "PopulateOperation":	// populates the focused operation API parameter w/ applicable values	EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
		   // arguments[3]		[number] the numeric portion of adjusted parameters (<select>) id	1234
		   // arguments[4]		[string] the data type to use for population: b,e,n,o,m,s		'b'
//		   // arguments[5]		[string] the prior selection value in the list BEFORE populuation	'true'
			// if there are no objects in the listing, then nothing has been assigned yet, so lets populate the <optgroup>!
//			if (listCount('Parameter'+arguments[3]+'_ModuleMaker',0,'options','Object') > 0) {
//alert('we already have this parameter populated, exiting...');
//Project(_sProjectUI,'succ','DEBUG: we already have this parameter populated, exiting...'); 
//return true; }
			var oListbox = document.getElementById('Parameter'+arguments[3]+'_ModuleMaker');

			var oClicked = arguments[2];		// so the 'success' callback works correctly
			var id=arguments[3];			// so the 'success' callback works correctly
			var sPriorValue = oListbox.value;
			var sPriorText = oListbox.options[oListbox.selectedIndex].text;
//Project(_sProjectUI,'succ','DEBUG: prior selection2 |'+sPriorValue+'|'); 
//Project(_sProjectUI,'succ','DEBUG: prior selection2 |'+arguments[5]+'|'); 

			// lets remove any saved option (since it's about to be added back with the full list of available options)
			Listbox('RemoveOption',oListbox,'*',null,'Object');

			Listbox('AddOption',oListbox,'Loading...', 'Loading...', 'Object', '', true);

//alert('count: |' + listCount('Parameter'+arguments[3]+'_ModuleMaker',0,'options') +'|'+ listCount('Parameter'+arguments[3]+'_ModuleMaker',0,'options','Object') +'|');
//return true;
//alert('populating! |'+arguments[4]+'|');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=populate&T=operation&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idModule='+document.getElementById('idModules_ModuleMaker').value+'&idParameter='+arguments[3]+'&sDataType='+arguments[4],'','',arguments[2],'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked,id,sPriorValue);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,oClicked);},function(){ModuleMaker('timeout',Callback,oClicked);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=populate&T=operation&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idModule='+document.getElementById('idModules_ModuleMaker').value+'&idParameter='+arguments[3]+'&sDataType='+arguments[4],'','',arguments[2],'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked,id,sPriorValue);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,oClicked);},function(){ModuleMaker('timeout',Callback,oClicked);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idModule='+document.getElementById('idModules_ModuleMaker').value+'&idParameter='+arguments[3]+'&sDataType='+arguments[4],arguments[2],function(){ModuleMaker('s_'+sAction,Callback,oClicked,id,sPriorValue,sPriorText);});
			break;
		case "s_PopulateOperation":		// success!
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
		   // arguments[3]		[number] the numeric portion of adjusted parameters (<select>) id	1234
		   // arguments[4]		[string] the prior selection value of the <select>; this is automated
		   // arguments[5]		[string] the prior selection text of the <select>; this is automated
//alert('clearing |Parameter'+arguments[3]+'_ModuleMaker|');
//Project(_sProjectUI,'succ','DEBUG: prior selection |'+arguments[4]+'|');
			var oListbox = document.getElementById('Parameter'+arguments[3]+'_ModuleMaker');

			// lets clear the 'Loading...' option we just added
			Listbox('RemoveOption',oListbox);

			var O = XML.getElementsByTagName("object");
//alert('return count: ' + O.length);
			for (var i=0; i<O.length; i++)					// add all returned objects to the listbox
// LEFT OFF - add each returned object to the <optgroup>; may need to also pass the currently select module to limit returned objects
				{ Listbox('AddOption',oListbox, O[i].getAttribute('id'), O[i].getAttribute('sName'), 'Object', 'ogObject'); }

			// re-select the option that was selected prior to loading
			if (arguments[5] == "''")					// if a blank default value is provided (e.g. no callback), then find the option based on the text value of the <option>
				{ Listbox('SelectOption',oListbox,"''",'text'); }
			else								// otherwise we have a value, so search for it that way
				{ Listbox('SelectOption',oListbox,arguments[4]); }

			// indicate that we've populated the <select>
			arguments[2].setAttribute('data-populate', '1');
			break;




		// Assign the Operation Value
		case "AssignOperation":		// assigns the selected value of the focused operation API parameter	EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[number] database row id of this operation				1234
		   // arguments[3]		[string][object] the object that was clicked (to disable it)		this
		   // arguments[4]		[number] the numeric portion of adjusted parameters (<select>) id	1234
		   // arguments[5]		[string] the object database row id to use -OR- an explicit value	'blue'
			// WARNING: this MUST come before the following 'if'
			if (document.getElementById('Parameter'+arguments[4]+'_ModuleMaker').value == '+' && document.getElementById('Value'+arguments[4]+'_ModuleMaker').style.display != 'block') {
				document.getElementById('Value'+arguments[4]+'_ModuleMaker').value = '';			//    remove any prior value
				document.getElementById('Value'+arguments[4]+'_ModuleMaker').style.display = 'block';		//    show the associated textbox
				document.getElementById('Value'+arguments[4]+'_ModuleMaker').focus();				//    and set focus to it

//					oListbox.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
//					oListbox.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
//					if (oListbox.selectedIndex == 0) {
//						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'none';
//					} else {
//						oListbox.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
//						oListbox.parentNode.getElementsByClassName('save')[0].style.display = 'block';
//					}
				// NOTE: no reason to 'return true;' here since it will be triggered in the below 'if'
			}

			// if the selected index == 0 -OR- the user is adding a new value, but may have accidentally pressed <ENTER> without supplying a value, then exit
			if (document.getElementById('Parameter'+arguments[4]+'_ModuleMaker').value == 0 || (document.getElementById('Parameter'+arguments[4]+'_ModuleMaker').value == '+' && document.getElementById('Value'+arguments[4]+'_ModuleMaker').value == '')) {
//alert('not processing a parameter assignment due to non-savible selection.');
return true; }
			var oClicked = arguments[3];		// so the 'success' callback works correctly
			var id=arguments[4];			// so the 'success' callback works correctly
//			var sPrior = document.getElementById('Parameter'+arguments[4]+'_ModuleMaker').value;
//alert('assiging!');
//return true;
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=assign&T=operation&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idParameters='+arguments[4]+'&sValue='+escape(arguments[5]),'','',arguments[3],'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked,id,sPrior);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,oClicked);},function(){ModuleMaker('timeout',Callback,oClicked);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=assign&T=operation&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idParameters='+arguments[4]+'&sValue='+escape(arguments[5]),'','',arguments[3],'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked,id);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,oClicked);},function(){ModuleMaker('timeout',Callback,oClicked);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=assign&T=operation&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idParameters='+arguments[4]+'&sValue='+escape(arguments[5]),'','',arguments[3],'','',function(){ModuleMaker('s_'+sAction,Callback,oClicked,id);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback,oClicked);},function(){ModuleMaker('timeout',Callback,oClicked);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/09/10
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idParameters='+arguments[4]+'&sValue='+escape(arguments[5]),arguments[3],function(){ModuleMaker('s_'+sAction,Callback,id);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idOperations='+arguments[2]+'&idParameters='+arguments[4]+'&sValue='+escape(arguments[5]),arguments[3],function(){ModuleMaker('s_'+sAction,Callback,id);});
			break;
		case "s_AssignOperation":	// success!
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[number] the numeric portion of adjusted parameters (<select>) id	1234
		   // arguments[3]		[string] the prior selection of the <select>; this is automated
			// add the new explicit value if it was just entered
			if (document.getElementById('Parameter'+arguments[2]+'_ModuleMaker').value == '+' && document.getElementById('Value'+arguments[2]+'_ModuleMaker').style.display == 'block') {
				Listbox('AddOption','Parameter'+arguments[2]+'_ModuleMaker',document.getElementById('Value'+arguments[2]+'_ModuleMaker').value,document.getElementById('Value'+arguments[2]+'_ModuleMaker').value,'Explicit','',bSelect=true);
				document.getElementById('Value'+arguments[2]+'_ModuleMaker').style.display='none';	// hide the associated <textbox>

			// update the value if it is explicit and the prior selected value was not the parameters' name (e.g. it had an actual prior value and not default selected index 0), then...
			} else if (document.getElementById('Parameter'+arguments[2]+'_ModuleMaker').value == '+' && arguments[3] != '0') {
				// select the prior value in the listing
				if (Listbox('SelectOption','Parameter'+arguments[2]+'_ModuleMaker',DATA['sValue'])) {
					// replace the old EXPLICIT value with the new one
					Listbox('ReplaceOption','Parameter'+arguments[2]+'_ModuleMaker',document.getElementById('Value'+arguments[2]+'_ModuleMaker').value,document.getElementById('Value'+arguments[2]+'_ModuleMaker').value,DATA['sValue']);
					document.getElementById('Value'+arguments[2]+'_ModuleMaker').style.display='none';	// hide the associated <textbox>
				}
			}

			// send a notification to the user
			Project(_sProjectUI,'succ');

			// reset the (form) objects
			if (DATA.hasOwnProperty("sValue")) { delete DATA['sValue']; }			// to prevent contamination between calls
			break;




		case "RenderOperation":		// render the operation in the <ul>					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[number] database row id of this operation				1234
		   // arguments[3]		[string] type of operation: Custom,Load,Save,Delete,API			'save'
		   // arguments[4]		[string] the API name							'SaveEmployee'
		   // arguments[5]		[string] position of the parameter in the API: only,first,next,last	'next'
		   // arguments[6]		[string][object] the values of the parameter (code or API parameters)	{id:'1',sName:'Save',sDataType:'b',sDefault:'true',fkObjects:'1234',sObject:'API Name',sValue:'Explicit Value'}
		   // NOTE			this is called by multiple functions so it's coded as such, not as a normal progression of steps
			var oLI = document.createElement("li");					// create a new <li> for the added operation
			var sAPI = '';
			var sTemp = '';
//alert('in RenderOperation |'+arguments[1]+'|'+arguments[2]+'|'+arguments[3]+'|'+arguments[4]+'|'+'|'+arguments[5]+'|');
			if (arguments[3] == 'Custom')
				{
//alert('we have custom code!');
 sAPI = "<textarea id='sCode"+arguments[2]+"_ModuleMaker' maxlength='3000' class='textbox Code'>"+arguments[6]+"</textarea>\n<br />\n<input type='button' value='Save' class='button OTButton' onClick=\"ModuleMaker('SaveOperation',null,this,"+arguments[2]+");\" />\n"; }
			else if (arguments[3] == 'Load')
				{ sAPI = "- Load Database Record -\n"; }
			else if (arguments[3] == 'Save')
				{ sAPI = "- Save Database Record -\n"; }
			else if (arguments[3] == 'Delete')
				{ sAPI = "- Delete Database Record -\n"; }
			else if (arguments[3] == 'Disable')
				{ sAPI = "- Disable Database Record -\n"; }
			else	{										// otherwise an existing saved action was added, so...

				// store the initial value assigned to the <select> (so it can be auto-selected upon its population)
//				if (arguments[6].sValue != '' && arguments[6].sValue != null) { var sSelection = arguments[6].sValue; }
//				else if (arguments[6].sObject != '' && arguments[6].sObject != null) { var sSelection = arguments[6].fkObjects; }
//				else if (arguments[6].sDefault != '' && arguments[6].sDefault != null) { var sSelection = arguments[6].sDefault; }
//				else { var sSelection = ''; }
//Project(_sProjectUI,'succ','DEBUG: |'+arguments[6].sValue+'|'+arguments[6].fkObjects+'|'+'|'+arguments[6].sDefault+'|'); 
//Project(_sProjectUI,'succ','DEBUG: populating |'+this.getAttribute('data-populate')+'|"+sSelection+"|'); 

//alert('adding parameter! (id:'+arguments[2]+';type:'+arguments[3]+';name:'+arguments[4]+') |'+arguments[6].id+'|'+arguments[6].sName+'|'+arguments[6].sDataType+'|'+arguments[6].sDefault+'|'+arguments[6].fkObjects+'|'+arguments[6].sObject+'|'+arguments[6].sValue+'|');
				if (arguments[5] == 'first' || arguments[5] == 'only')				//   if this is the first -OR- only parameter, then store the beginning of the API
					{ sAPI = "<ul id='ul"+arguments[2]+"_ModuleMaker'>\n<li>" + arguments[4] + "(\n"; }

				// add a parameter (one for each call of this function)
//				sAPI += "<li><select id='Parameter"+arguments[6].id+"_ModuleMaker' size='1' class='listbox TQListbox' data-populate='0' onChange=\"ModuleMaker('AdjustForm',&quot;ModuleMaker('AssignOperation',null,'Parameter"+arguments[6].id+"_ModuleMaker','"+arguments[6].id+"',document.getElementById('Parameter"+arguments[6].id+"_ModuleMaker').value);&quot;,this,'Value"+arguments[6].id+"_ModuleMaker','values');\" onFocus=\"if(this.getAttribute('data-populate')=='0'){ModuleMaker('PopulateOperation',null,this,"+arguments[6].id+",'"+arguments[6].sDataType+"',&quot;"+sSelection+"&quot;);}\">\n" +
// UPDATED 2025/09/10
//				sAPI += "<li><select id='Parameter"+arguments[6].id+"_ModuleMaker' size='1' class='listbox TQListbox' data-populate='0' onChange=\"ModuleMaker('AdjustForm',&quot;ModuleMaker('AssignOperation',null,'Parameter"+arguments[6].id+"_ModuleMaker','"+arguments[6].id+"',document.getElementById('Parameter"+arguments[6].id+"_ModuleMaker').value);&quot;,this,'Value"+arguments[6].id+"_ModuleMaker','values');\" onFocus=\"if(this.getAttribute('data-populate')=='0'){ModuleMaker('PopulateOperation',null,this,"+arguments[6].id+",'"+arguments[6].sDataType+"');}\">\n" +
				sAPI += "<li><select id='Parameter"+arguments[6].id+"_ModuleMaker' size='1' class='listbox TQListbox' data-populate='0' onChange=\"ModuleMaker('AssignOperation',null,"+arguments[2]+",'Parameter"+arguments[6].id+"_ModuleMaker',"+arguments[6].id+",document.getElementById('Parameter"+arguments[6].id+"_ModuleMaker').value);\" onFocus=\"if(this.getAttribute('data-populate')=='0'){ModuleMaker('PopulateOperation',null,this,"+arguments[6].id+",'"+arguments[6].sDataType+"');}\">\n" +
					"	<option value='0'>"+arguments[6].sName+"</option>\n";
				if (arguments[6].sDefault != '') {
					if (arguments[6].sObject == '' && arguments[6].sValue == '') { sTemp = ' selected'; } else { sTemp = ''; }
					sAPI += "	<optgroup label='Default'>\n" +
						"		<option value='"+arguments[6].sDefault+"' class='ogDefault'"+sTemp+">"+arguments[6].sDefault+"</option>\n" +
						"	</optgroup>\n";
				}
				if (arguments[6].sDataType == 'b') {
					sAPI += "	<optgroup label='Explicit'>\n" +
						"		<option value='true' class='ogExplicit'"+(arguments[6].sValue=='true' ? 'selected' : '')+">True</option>\n" +
						"		<option value='false' class='ogExplicit'"+(arguments[6].sValue=='false' ? 'selected' : '')+">False</option>\n" +
						"	</optgroup>\n" +
						"	<optgroup label='Object'>\n";
					if (arguments[6].sObject != '') { sAPI += "		<option value='"+arguments[6].fkObjects+"' class='ogObject' selected>"+arguments[6].sObject+"</option>\n"; }
					sAPI += "	</optgroup>\n";
				} else if (arguments[6].sDataType == 'e') {
					sAPI += "	<optgroup label='Explicit'>\n" +
						"		<option value='+' class='ogExplicit'>Use</option>\n";
					if (arguments[6].sValue != '') { sAPI += "		<option value='"+arguments[6].sValue+"' class='ogExplicit' selected>"+arguments[6].sValue+"</option>\n"; }
					sAPI += "	</optgroup>\n" +
						"	<optgroup label='Object'>\n";
					if (arguments[6].sObject != '') { sAPI += "		<option value='"+arguments[6].fkObjects+"' class='ogObject' selected>"+arguments[6].sObject+"</option>\n"; }
					sAPI += "	</optgroup>\n";
				} else if (arguments[6].sDataType == 'n') {
					sAPI += "	<optgroup label='Explicit'>\n" +
						"		<option value='+' class='ogExplicit'>Use</option>\n";
					if (arguments[6].sValue != '') { sAPI += "		<option value='"+arguments[6].sValue+"' class='ogExplicit' selected>"+arguments[6].sValue+"</option>\n"; }
					sAPI += "	</optgroup>\n" +
						"	<optgroup label='Object'>\n";
					if (arguments[6].sObject != '') { sAPI += "		<option value='"+arguments[6].fkObjects+"' class='ogObject' selected>"+arguments[6].sObject+"</option>\n"; }
					sAPI += "	</optgroup>\n";
				} else if (arguments[6].sDataType == 'o' || arguments[6].sDataType == 'm') {
					sAPI += "	<optgroup label='Object'>\n";
					if (arguments[6].sObject != '') { sAPI += "		<option value='"+arguments[6].fkObjects+"' class='ogObject' selected>"+arguments[6].sObject+"</option>\n"; }
					sAPI += "	</optgroup>\n";
				} else if (arguments[6].sDataType == 's') {
					sAPI += "	<optgroup label='Explicit'>\n" +
						"		<option value='+' class='ogExplicit'>Use</option>\n";
					if (arguments[6].sValue != '') { sAPI += "		<option value='"+arguments[6].sValue+"' class='ogExplicit' selected>"+arguments[6].sValue+"</option>\n"; }
					sAPI += "	</optgroup>\n" +
						"	<optgroup label='Object'>\n";
					if (arguments[6].sObject != '') { sAPI += "		<option value='"+arguments[6].fkObjects+"' class='ogObject' selected>"+arguments[6].sObject+"</option>\n"; }
					sAPI += "	</optgroup>\n";
				}

				sAPI += "</select><input type='textbox' id='Value"+arguments[6].id+"_ModuleMaker' maxlength='32' placeholder='Value' class='textbox OHTextbox toggleText' onKeyPress=\"if(event.keyCode==13){ModuleMaker('AssignOperation',null,"+arguments[2]+",'Parameter"+arguments[6].id+"_ModuleMaker','"+arguments[6].id+"',this.value);}\" />\n";

				if (arguments[5] == 'last' || arguments[5] == 'only') { sAPI += "<li>);\n</ul>\n"; }
				else { sAPI += "<li>,\n"; }
			}
			return sAPI;
			break;




		case "MoveOperation":		// moves an operations' <li> up or down one spot in the listing		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string] the direction to move the <li>			     [up, down]	'up'
		   // NOTE			https://stackoverflow.com/questions/57791296/how-to-move-li-items-up-or-down-after-a-corresponding-button-is-clicked-in-jquer
			var oListbox = document.getElementById('idOperations_ModuleMaker');

			if (oListbox.selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select an operation before movement can occur.");
				return false;
			}

			if (arguments[2] == 'up') {
				if (oListbox.selectedIndex == 0) { return true; }	// if we're already in the top-most spot, exit
				var oLI=$('#ulOperations_ModuleMaker>li:eq('+(oListbox.selectedIndex-1)+')');
					$('#ulOperations_ModuleMaker>li:eq('+oListbox.selectedIndex+')').insertBefore(oLI);
			} else {
				if (oListbox.selectedIndex == oListbox.options.length-1) { return true; }	// if we're already in the top-most spot, exit
				var oLI=$('#ulOperations_ModuleMaker>li:eq('+(oListbox.selectedIndex+1)+')');
					$('#ulOperations_ModuleMaker>li:eq('+oListbox.selectedIndex+')').insertAfter(oLI);
			}
			break;










		// --- INTERFACE TAB ---


		// Loads the Object Styling
		case "LoadStyling":		// Loads the selected object with saved styles				EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this



// LEFT OFF - complete the code below to work with this function
//			var oModules = document.getElementById('idModules_ModuleMaker');
//			var oGroups = document.getElementById('idGroups_ModuleMaker');
// REMOVED 2025/07/23 - consolidated to just one object
//			var oObjects = document.getElementById('idObjects2_ModuleMaker');
			var oObjects = document.getElementById('idObjects3_ModuleMaker');
// REMOVED 2025/08/25
//			var oStyles = document.getElementById('idStyles_ModuleMaker');
//			var oCreate = document.getElementById('sStyles_ModuleMaker');

			// reset/clear form objects back to defaults
			document.getElementById('idStyling_ModuleMaker').options.length = 0;			// reset the Styles list to blank
//			document.getElementById('idObjects2_ModuleMaker').options.length = 0;			// reset the Objects list to blank

			// en/disable the associated objects
			var bDisabled = (oObjects.selectedIndex > 0) ? false : true;
// UPDATED 2025/09/01
//			var sObjects = new Array('idStyles3_ModuleMaker','objStylingAdd_ModuleMaker','objStylingDel_ModuleMaker','idStyling_ModuleMaker');
			var sObjects = new Array('idStyles3_ModuleMaker','idStyling_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			if (document.getElementById('idObjects3_ModuleMaker').selectedIndex == 0) {
//alert('exiting populating sytles ');
return false; }




// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=populate&T=styles&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idObjects2_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=populate&T=styles&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idObjects2_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// REMOVED 2025/07/23 - consolidated to just one object
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idObjects2_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idObjects3_ModuleMaker').value+'&nTheme='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadStyling":	// success!
			// lets clear the existing options
			document.getElementById('idStyling_ModuleMaker').options.length = 0;

			var S = XML.getElementsByTagName("style");
			for (var i=0; i<S.length; i++)					// add all returned objects to the listbox
				{ Listbox('AddOption','idStyling_ModuleMaker', S[i].getAttribute('id'), S[i].getAttribute('sName').replace(/^\./, '')); }

// LEFT OFF - update the below code since we only need to show 'OBJECT SPECIFIC' in the listing AND NO OTHER CHAGNES!  The changes need to occur with interaction on the 'Themes' tab
			var S = XML.getElementsByTagName("specific");
			for (var i=0; i<S.length; i++) {				// modify the option value and class if a style is returned
				Listbox('AddOption','idStyling_ModuleMaker', S[i].getAttribute('id'), '-OBJECT SPECIFIC-');		// add this to the applied styles listing
// MOVED 2025/08/06 - this needs to be moved into LoadStyle
//				Listbox('OptionClass','idStyles_ModuleMaker','add','data','OBJECT SPECIFIC','text','Objects');		// add a 'data' class to the styles selection listing
//				Listbox('ReplaceOption','idStyles_ModuleMaker',S[i].getAttribute('id'),null,'OBJECT SPECIFIC','text','Objects');	// assign its database id to the option value
//				if (document.getElementById('idStyles_ModuleMaker').options[document.getElementById('idStyles_ModuleMaker').selectedIndex].text == 'OBJECT SPECIFIC')	// now load its values if its currently selected
//					{ ModuleMaker('LoadStyle'); }
			}
//			if (S.length == 0) {						// if no object specific style is available, then...
//				Listbox('OptionClass','idStyles_ModuleMaker','delete','data','OBJECT SPECIFIC','text','Objects');	// remove the 'data' class
//				Listbox('ReplaceOption','idStyles_ModuleMaker','',null,'OBJECT SPECIFIC','text','Objects');		// remove the option value
//				if (document.getElementById('idStyles_ModuleMaker').options[document.getElementById('idStyles_ModuleMaker').selectedIndex].text == 'OBJECT SPECIFIC')	// clear any prior value in the code textbox
//					{ document.getElementById('sCSS_ModuleMaker').value = ''; }
//			}
			break;




		// Add the Selected Styling
		case "AddStyling":		// add the selected style to the selected object			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			var oStyles = document.getElementById('idStyles3_ModuleMaker');
			var oStyling = document.getElementById('idStyling_ModuleMaker');
			var nCustom = Listbox('CountOptions',oStyles,'Objects');
			var sParent = '';
			var sPrimary = '';						// the name of the primary class applied
			var bPrimary = false;						// indicates the added class is a primary one
			var s_Primary = new Array('checkbox','radio','image','video','button','combobox','listbox','password','toggle','infobox','textbox','textarea','table');

// REMOVED 2025/08/25 - this was removed since the 'Application' styles were removed from the listing
//			if (oStyles.selectedIndex < (2 + Listbox('CountOptions','idStyles_ModuleMaker','Application'))) {
//				Project(_sProjectUI,'fail',"Application CSS styles can not be applied to objects.");
//				return false;
//			}
			if (isNaN(oStyles.value)) {
				Project(_sProjectUI,'fail',"You must enter the CSS for the style before it can be added to the object.");
				return false;
			}
			if (oStyles.options[oStyles.selectedIndex].text == 'label') {					// this prevents checkbox, radio button, image, and video labels from assignment (since these will be taken from the language data)
				Project(_sProjectUI,'fail',"Labels can not be assigned to fields.");
				return false;
			}
			if (oStyles.options[oStyles.selectedIndex].text == 'encrypted') {				// this prevents the encrypted style from assignment (since these will be taken from the object settings)
				Project(_sProjectUI,'fail',"The encrypted style can not be assigned to fields.");
				return false;
			}

// UPDATED 2025/09/17
//			if (Listbox('CheckOption','idStyling_ModuleMaker',oStyles.options[oStyles.selectedIndex].text,'text')) {
// LEFT OFF - this is NOT working because both <select>'s are using different id numbers for their values
			if (Listbox('CheckOption','idStyling_ModuleMaker',oStyles.value,'text')) {
				Project(_sProjectUI,'fail',"The selected style is already applied to the object.");
				return false;
			}

// REMOVED 2025/06/08 - we need to expand this to only check for adding more than one *PARENT* style (e.g. textbox), but not any of its children (e.g. 18textbox)
//			for (var i=0; i<document.getElementById('idStyling_ModuleMaker').options.length; i++) {
//				if (Listbox('CheckOption','idStyles_ModuleMaker',oStyles.options[oStyles.selectedIndex].text,'text','Objects')) {
//					Project(_sProjectUI,'fail',"There is already an object style applied to the object.");
//					return false;
//				}
//			}
			// check that multiple primary styles aren't being added to the same field/object
			for (var i=0; i<s_Primary.length; i++ )								// determine if the style attempted to be added is a primary one
				{ if (oStyles.options[oStyles.selectedIndex].text == s_Primary[i]) {bPrimary = true; break;} }
			for (var i=0; i<oStyling.options.length; i++) {
				for (var j=0; j<s_Primary.length; j++ ) {
					if (oStyling.options[i].text == s_Primary[j]) {
						if (bPrimary) {								// if we are adding a primary, we need to exit since another primary has already been assigned
							Project(_sProjectUI,'fail',"The primary style \""+s_Primary[j]+"\" has already been assigned to this field.");
							return false;
						}
						sPrimary = s_Primary[j];						// otherwise store the primary class alredy assigned
						break;
					}
				}
			}
//alert('sPrimary |'+sPrimary+'|');
			if (sPrimary != '') {										// if SOME styling has been added, then lets proceed with more checks
				// make sure any supplemental class belongs to the primary (e.g. button12 for button)
				for (var i=0; i<oStyles.options.length; i++) {							// cycle through all the available styles to select
					for (var j=0; j<s_Primary.length; j++ )							// compare the styles' text to the primary style names
						{ if (oStyles.options[i].text == s_Primary[j]) {sParent=s_Primary[j]; break;} }	// if one matches, then store that name as the iterated parent style

					// if there is a stored parent style -AND- the parent does NOT equal the primary style of the field -AND- we have reached the style attempting to be added, then...
					if (sParent != '' && sParent != sPrimary && i == oStyles.selectedIndex) {
						Project(_sProjectUI,'fail',"The selection does not belong to the \""+sPrimary+"\" primary style assigned.");
						return false;
					}
					// if the sub-style selection is a member of the primary style (e.g. button12 for button) -OR- we're now in the Custom styles, then we can exit!
					if (i == oStyles.selectedIndex || i >= nCustom) { break; }
				}
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
//alert('adding style');
//return true;
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=add&T=style&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idObjects='+document.getElementById('idObjects2_ModuleMaker').value+'&idStyles='+document.getElementById('idStyles_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=add&T=style&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idObjects='+document.getElementById('idObjects2_ModuleMaker').value+'&idStyles='+document.getElementById('idStyles_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// REMOVED 2025/07/23 - consolidated to just one object
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idObjects='+document.getElementById('idObjects2_ModuleMaker').value+'&idStyles='+document.getElementById('idStyles_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idObjects='+document.getElementById('idObjects3_ModuleMaker').value+'&idStyles='+oStyles.value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_AddStyling":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('AddOption','idStyling_ModuleMaker', DATA['id'], document.getElementById('idStyles3_ModuleMaker').options[document.getElementById('idStyles3_ModuleMaker').selectedIndex].text);

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - addstyling');
			ModuleMaker('RenderLayout'); }

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Associated Style
		case "DisableStyling":		// "delete" the selected style from the selected object			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
// REMOVED 2026/08/27 - this is no longer applicable
//			if (document.getElementById('idStyling_ModuleMaker').selectedIndex == -1) {
//				Project(_sProjectUI,'fail',"You must select a style before it can be deleted from the object.");
//				return false;
//			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=style&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idStyling_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=style&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idStyling_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idStyling_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableStyling":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('RemoveOption','idStyling_ModuleMaker');

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// Toggle the appropriate objects
			ModuleMaker('ToggleStyling');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render 3');
 ModuleMaker('RenderLayout'); }
			break;




		// Toggles the Styling Objects
		case "ToggleStyling":		// toggles the tyling objects						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			var oObjects = document.getElementById('idObjects3_ModuleMaker');
			var oStyles = document.getElementById('idStyles3_ModuleMaker');
			var oStyling = document.getElementById('idStyling_ModuleMaker');

			if (document.activeElement == oStyles) { oStyling.selectedIndex = -1; }
			if (document.activeElement == oStyling) { oStyles.selectedIndex = 0; }

			var bDisabled;
			var sObjects;
			var bDisabled1 = (oObjects.selectedIndex > 0 && oStyles.selectedIndex > 0) ? false : true;
			var sObjects1 = new Array('objStylingAdd_ModuleMaker');
			var bDisabled2 = (oStyling.selectedIndex > -1) ? false : true;
			var sObjects2 = new Array('objStylingDel_ModuleMaker');

			for (let j=1; j<=2; j++) {									// cycle both sets above to enable one while disabling the other group
				bDisabled = eval('bDisabled'+j);
				sObjects = eval('sObjects'+j);
				for (let i=0; i<sObjects.length; i++) {						// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}
			}
			break;










		// Load the Saved Object Order
		case "LoadOrder":		// loads the saved object ordering					EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']

//			var oModules = document.getElementById('idModules_ModuleMaker');
//			var oTabs = document.getElementById('idTabs_ModuleMaker');
			var oGroups = document.getElementById('idGroups3_ModuleMaker');
//			var oObjects = document.getElementById('idObjects_ModuleMaker');
			var oObjects = document.getElementById('idObjects3_ModuleMaker');
//			var oCreate = document.getElementById('sGroups_ModuleMaker');
			var oOrder = document.getElementById('nOrder_ModuleMaker');

			// reset/clear this listbox back to defaults
//			oObjects.selectedIndex = 0;									//   reset the Objects to 'Select...'
			oOrder.options.length = 0;									//   erase any Objects from a prior Tabs selection

			// en/disable the associated objects
// UPDATED 2025/07/23
//			var bDisabled = (oGroups.selectedIndex > 0) ? false : true;
//			var sObjects = new Array('idObjects3_ModuleMaker','nOrder_ModuleMaker','objOrderLeft_ModuleMaker','objOrderRight_ModuleMaker','objOrderUp_ModuleMaker','objOrderDown_ModuleMaker','objOrderSave_ModuleMaker');
			var bDisabled = (oObjects.selectedIndex > 0) ? false : true;
			var sObjects = new Array('nOrder_ModuleMaker','objOrderLeft_ModuleMaker','objOrderRight_ModuleMaker','objOrderUp_ModuleMaker','objOrderDown_ModuleMaker','objOrderSave_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// do nothing if there are no Groups -OR- the selected Objects is 'Select...' -OR- the order is already populated
// UPDATED 2025/07/23
//			if (oGroups.selectedIndex < 1) {	// && oObjects.selectedIndex == 0
			if (oGroups.selectedIndex < 1 || oObjects.selectedIndex == 0 || oOrder.options.length > 0) {
//alert('exiting loading order');
 return false; }




			// default value assignments
			if (arguments.length < 2) { arguments[1] = ''; }
			if (arguments.length < 3) { arguments[2] = ''; }

// UPDATED - 2025/07/21
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
//alert('loading order');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups3_ModuleMaker').value),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups3_ModuleMaker').value)+'&sOrder=nIndex&sInclude=visible','','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>objects<,(sUsername),(sSessionID),&fkGroups='+escape(oGroups.value)+'&sOrder=nIndex&sInclude=visible',oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadOrder":		// success!
			var nLine = 0;
			var sText = '';
			var sValue = '';

			document.getElementById('nOrder_ModuleMaker').options.length = 0;

			var O = XML.getElementsByTagName("object");
			for (i=0; i<O.length; i++) {									// cycle the returned objects
				if (O[i].getAttribute('nLine') != nLine) {						// if we've reached a new line, then...
					sText = sText.substring(0,sText.length-1);					//   remove the trailing comma
					sValue = sValue.substring(0,sValue.length-1);
					Listbox('AddOption','nOrder_ModuleMaker', sValue, sText);			//   write the current values to the <select>
					nLine = O[i].getAttribute('nLine');						//   update the 'nLine' value with the next line number
					sText = '';									//   reset the values
					sValue = '';
				}

				sText += O[i].getAttribute('sName')+',';						// if we've made it here we need to append/start a new line
				sValue += O[i].getAttribute('id')+',';
			}
			sText = sText.substring(0,sText.length-1);							// remove the trailing comma
			sValue = sValue.substring(0,sValue.length-1);
			Listbox('AddOption','nOrder_ModuleMaker', sValue, sText);					// add the file line to the <select>
			break;




		// Save the Objects' Order
		case "SaveOrder":		// saves the order that the objects have been arranged			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
			if (document.getElementById('idGroups3_ModuleMaker').selectedIndex == 0) {
				Project(_sProjectUI,'fail',"You must select a group before updating the order.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var oCombobox = document.getElementById('nOrder_ModuleMaker');
			var sQuery = '&nOrder_ModuleMaker=';

			for (var i=0; i<oCombobox.options.length; i++)					// go through each option and store its values
				{ sQuery += encodeURIComponent(oCombobox.options[i].value+'|'); }
			sQuery = sQuery.slice(0,-3);							// remove the trailing '|' symbol (-3 since '|' will be encoded as '%7C')

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=order&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+sQuery,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=order&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+sQuery,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),'+sQuery,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_SaveOrder":
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - saveorder');
			ModuleMaker('RenderLayout'); }
			break;










		// Load the Layout
		case "LoadLayout":		// loads all the saved groups in the layout				EXAMPLES		[INDICATES OPTIONAL; DEFAULT VALUE]
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
//			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex == 0 || document.activeElement.id == 'idModules4_ModuleMaker' || document.activeElement.id == 'idTabs4_ModuleMaker') {
//alert('early exit loadlayout');
// return false; }

//			var oModules = document.getElementById('idModules_ModuleMaker');
			var oTabs = document.getElementById('idTabs3_ModuleMaker');
//			var oGroups = document.getElementById('idGroups3_ModuleMaker');
//			var oObjects = document.getElementById('idObjects_ModuleMaker');
			var oObjects = document.getElementById('idObjects3_ModuleMaker');
//			var oCreate = document.getElementById('sGroups_ModuleMaker');
			var oLayout = document.getElementById('idLayout_ModuleMaker');

			// reset/clear this listbox back to defaults
//			oObjects.selectedIndex = 0;									//   reset the Objects to 'Select...'
			oLayout.options.length = 0;									//   erase any Objects from a prior Tabs selection

			// en/disable the associated objects
// UPDATED 2025/07/23
//			var bDisabled = (oGroups.selectedIndex > 0) ? false : true;
//			var sObjects = new Array('idObjects3_ModuleMaker','nOrder_ModuleMaker','objOrderLeft_ModuleMaker','objOrderRight_ModuleMaker','objOrderUp_ModuleMaker','objOrderDown_ModuleMaker','objOrderSave_ModuleMaker');
			var bDisabled = (oTabs.selectedIndex > 0) ? false : true;
// UPDATED 2025/09/01
//			var sObjects = new Array('idModules4_ModuleMaker','idTabs4_ModuleMaker','idGroups4_ModuleMaker','idLayout_ModuleMaker','objGroupNew_ModuleMaker','objGroupAdd_ModuleMaker','objGroupDel_ModuleMaker','objGroupUp_ModuleMaker','objGroupDown_ModuleMaker','objGroupSave_ModuleMaker');
			var sObjects = new Array('idModules4_ModuleMaker','idTabs4_ModuleMaker','idGroups4_ModuleMaker','idLayout_ModuleMaker','objGroupNew_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// do nothing if there are no Groups -OR- the selected Objects is 'Select...' -OR- the order is already populated
			if (oTabs.selectedIndex == 0) {
//alert('exiting loading layout');
				document.getElementById('sPreview_ModuleMaker').value = '';
				document.getElementById('oPreview_ModuleMaker').srcdoc = '';
				return false;
			}


			var oClicked = (arguments.length < 3) ? '' : arguments[2];
if (1 == 0) {
			// do NOT process this function if 'Select...' was selected from the list
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex < 1) {
//alert('NOT loading layout since tab index < 1');
				document.getElementById('idModules4_ModuleMaker').className += ' disabled';
				document.getElementById('idModules4_ModuleMaker').disabled = true;
				document.getElementById('idTabs4_ModuleMaker').className += ' disabled';
				document.getElementById('idTabs4_ModuleMaker').disabled = true;
				document.getElementById('idGroups4_ModuleMaker').className += ' disabled';
				document.getElementById('idGroups4_ModuleMaker').disabled = true;
				document.getElementById('idLayout_ModuleMaker').className += ' disabled';
				document.getElementById('idLayout_ModuleMaker').disabled = true;
				document.getElementById('objGroupAdd_ModuleMaker').className += ' disabled';
				document.getElementById('objGroupAdd_ModuleMaker').disabled = true;
				document.getElementById('objGroupDel_ModuleMaker').className += ' disabled';
				document.getElementById('objGroupDel_ModuleMaker').disabled = true;
				document.getElementById('objGroupUp_ModuleMaker').className += ' disabled';
				document.getElementById('objGroupUp_ModuleMaker').disabled = true;
				document.getElementById('objGroupDown_ModuleMaker').className += ' disabled';
				document.getElementById('objGroupDown_ModuleMaker').disabled = true;
				return false;
			} else {
				document.getElementById('idModules4_ModuleMaker').className = document.getElementById('idModules4_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idModules4_ModuleMaker').disabled = false;
				document.getElementById('idTabs4_ModuleMaker').className = document.getElementById('idTabs4_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idTabs4_ModuleMaker').disabled = false;
				document.getElementById('idGroups4_ModuleMaker').className = document.getElementById('idGroups4_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idGroups4_ModuleMaker').disabled = false;
				document.getElementById('idLayout_ModuleMaker').className = document.getElementById('idLayout_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idLayout_ModuleMaker').disabled = false;
				document.getElementById('objGroupAdd_ModuleMaker').className = document.getElementById('objGroupAdd_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objGroupAdd_ModuleMaker').disabled = false;
				document.getElementById('objGroupDel_ModuleMaker').className = document.getElementById('objGroupDel_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objGroupDel_ModuleMaker').disabled = false;
				document.getElementById('objGroupUp_ModuleMaker').className = document.getElementById('objGroupUp_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objGroupUp_ModuleMaker').disabled = false;
				document.getElementById('objGroupDown_ModuleMaker').className = document.getElementById('objGroupDown_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objGroupDown_ModuleMaker').disabled = false;
			}
}
//alert('loading layout');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=layout&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkTabs='+document.getElementById('idTabs3_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=layout&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkTabs='+document.getElementById('idTabs3_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&fkTabs='+document.getElementById('idTabs3_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadLayout":		// success!
// MOVED ABOVE - 2025/07/25
//			document.getElementById('idLayout_ModuleMaker').options.length = 0;

			var G = XML.getElementsByTagName("group");
			for (i=0; i<G.length; i++)				// add all the saved groups to the last listbox
				{ Listbox('AddOption','idLayout_ModuleMaker', G[i].getAttribute('id'), G[i].getAttribute('sName')); }
			break;




		// Add the Group to the Layout
		case "AddLayout":		// add the selected group to the layout of the selected tab		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex == 0) {
				Project(_sProjectUI,'fail',"You must select a tab value at the top before adding a layout.");
				return false;
			}
			if (document.getElementById('idGroups4_ModuleMaker').selectedIndex == 0) {
				Project(_sProjectUI,'fail',"You must select a value in each of the three lists above before adding a layout.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=add&T=layout&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idTabs='+document.getElementById('idTabs3_ModuleMaker').value+'&idGroups='+document.getElementById('idGroups4_ModuleMaker').value+'&nIndex='+document.getElementById('idLayout_ModuleMaker').options.length,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=add&T=layout&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idTabs='+document.getElementById('idTabs3_ModuleMaker').value+'&idGroups='+document.getElementById('idGroups4_ModuleMaker').value+'&nIndex='+document.getElementById('idLayout_ModuleMaker').options.length,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idTabs='+document.getElementById('idTabs3_ModuleMaker').value+'&idGroups='+document.getElementById('idGroups4_ModuleMaker').value+'&nIndex='+document.getElementById('idLayout_ModuleMaker').options.length,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_AddLayout":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('AddOption','idLayout_ModuleMaker', DATA['id'], document.getElementById('idGroups4_ModuleMaker').options[document.getElementById('idGroups4_ModuleMaker').selectedIndex].text);

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - addlayout');
			ModuleMaker('RenderLayout'); }

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Group from the Layout
		case "DisableLayout":		// "delete" the selected group from the selected tab layout		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			if (document.getElementById('idLayout_ModuleMaker').selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select a group before it can be deleted from the tab.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=layout&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idLayout_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=layout&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idLayout_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idLayout_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableLayout":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('RemoveOption','idLayout_ModuleMaker');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - disablelayout');
			ModuleMaker('RenderLayout'); }

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// Toggle the appropriate objects
			ModuleMaker('ToggleLayout');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// Reset the Layout Form
		case "NewLayout":		// resets the layout form so a new one can be added			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			document.getElementById('idModules4_ModuleMaker').selectedIndex = 0;
			document.getElementById('idTabs4_ModuleMaker').options.length = 1;
			document.getElementById('idGroups4_ModuleMaker').options.length = 1;
			document.getElementById('idLayout_ModuleMaker').options.length = -1;

			ModuleMaker('ToggleLayout');
			break;




		// Toggles the Layout Objects
		case "ToggleLayout":		// toggles the layout objects						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			var oGroups = document.getElementById('idGroups4_ModuleMaker');
			var oLayout = document.getElementById('idLayout_ModuleMaker');

			if (document.activeElement == oGroups) { oLayout.selectedIndex = -1; }
			if (document.activeElement == oLayout) { oGroups.selectedIndex = 0; }

			var bDisabled;
			var sObjects;
			var bDisabled1 = (oLayout.selectedIndex > -1) ? false : true;
			var sObjects1 = new Array('objGroupUp_ModuleMaker','objGroupDown_ModuleMaker','objGroupSave_ModuleMaker');
			var bDisabled2 = (oGroups.selectedIndex > 0 && oLayout.selectedIndex == -1) ? false : true;
			var sObjects2 = new Array('objGroupAdd_ModuleMaker');
			var bDisabled3 = (oLayout.selectedIndex > -1) ? false : true;
			var sObjects3 = new Array('objGroupDel_ModuleMaker');

			for (let j=1; j<=3; j++) {									// cycle both sets above to enable one while disabling the other group
				bDisabled = eval('bDisabled'+j);
				sObjects = eval('sObjects'+j);
				for (let i=0; i<sObjects.length; i++) {						// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}
			}
			break;




		// Changes the Group Ordering in the Layout
		case "OrderLayout":		// moves the selected group up/down in the listing			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
//		   // arguments[3]		[string] the direction to move the <option>		     [up, down]	'up'
			// perform some safety checks
			if (document.getElementById('idLayout_ModuleMaker').selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select a group from the list before moving it.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
// REMOVED 2025/08/13 - separated the movement from the save (for uniformity)
//			var sDirection = (arguments[3] == 'up') ? 'up' : 'down';
			var oListbox = document.getElementById('idLayout_ModuleMaker');
			var sValues = '';

// REMOVED 2025/08/13 - separated the movement from the save (for uniformity)
//			Listbox('MoveOption','idLayout_ModuleMaker',sDirection);
			for (let i=0; i<oListbox.options.length; i++)			// go through each option to submit all the selected values
				{ sValues += (sValues=='' ? '' : '|') + oListbox.options[i].value; }


// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=order&T=layout&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idLayout_ModuleMaker='+escape(sValues),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback,sDirection);},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// REMOVED 2025/08/13 - separated the movement from the save (for uniformity)
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idLayout_ModuleMaker='+escape(sValues),oClicked,function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('f_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idLayout_ModuleMaker='+escape(sValues),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_OrderLayout":		// success!
		   // arguments[2]		[number] the originally selected option
			// send a notification to the user
			Project(_sProjectUI,'succ');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - orderlayout');
			ModuleMaker('RenderLayout'); }
			break;
// REMOVED 2025/08/13 - separated the movement from the save (for uniformity)
//		case "f_OrderLayout":		// failure...
//		   // arguments[2]		[string] the direction the option was previously moved
//			// send a notification to the user
//			Project(_sProjectUI,'fail');
//
//			// restore the originally selected option back to its original location
//			if (arguments[2] == 'up')
//				{ Listbox('MoveOption','idLayout_ModuleMaker','down'); }
//			else
//				{ Listbox('MoveOption','idLayout_ModuleMaker','up'); }
//			break;




		// Render the Objects in the Layout
		case "RenderLayout":		// "delete" the selected group from the selected tab layout		EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex == 0 || document.activeElement.id == 'idModules4_ModuleMaker' || document.activeElement.id == 'idTabs4_ModuleMaker') {
//alert('early exit renderlayout');
 return false; }

			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex == 0) {
//alert('exiting since a tab is NOT selected');
				document.getElementById('sPreview_ModuleMaker').value = '';
				return false;
			}

			if (arguments.length < 3) {
//alert('no object to disable');
 var oClicked = ''; }
			else {
//alert('theres an object to disable');
// UPDATED 2025/09/17
// var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

 }
//alert('rendering layout');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=render&T=layout&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&idTabs='+document.getElementById('idTabs3_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=render&T=layout&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&idTabs='+document.getElementById('idTabs3_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/09/06
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idTabs='+document.getElementById('idTabs3_ModuleMaker').value+'&idThemes='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&idTabs='+document.getElementById('idTabs3_ModuleMaker').value+'&idThemes='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,null,null,'sPreview_ModuleMaker');
			break;
		case "s_RenderLayout":		// success!
			// https://stackoverflow.com/questions/6102636/html-code-as-iframe-source-rather-than-a-url
			// https://www.studytonight.com/post/adding-iframe-to-webpage-dynamically-with-given-html-code
//alert('success!');
			document.getElementById('oPreview_ModuleMaker').srcdoc = document.getElementById('sPreview_ModuleMaker').value;
return true;
// VER2 - consolidate the rendering in the backend (since that's the only place we can publish modules)
			document.getElementById('sPreview_ModuleMaker').value = "";

			var bSeparate = false;
			var bHideBlur = false;					// if the UI cleanup code has been added for applicable textboxes
			var bHideClick = false;
			var bBlur = false;					// whether or not the 'onBlur' Javascript event has been processed
			var bDate = false;					// whether or not the 'onClick' Javascript event has been processed for epoch textboxes
			var nLine = -1;
			var LBLS = '';
			var OBJS = '';
			var HIDE = '';
			var HTML = "<!doctype html>\n\n" +
				"<html lang='en'>\n" +
				"<head>\n" +
				"	<title>Preview</title>\n" +
				"	<meta http-equiv='Content-Type' content='text/html; charset=utf-8' />\n" +
// PHP - START (migrated)
				"	<style>\n\n";

			var M = XML.getElementsByTagName("module")[0];

			var S = XML.getElementsByTagName("style");
			for (i=0; i<S.length; i++) {				// add all the saved styles
				let sClass = '.';
				// remove the preceeding dot if we're dealing with any object styles (or if it's a custom style that would already have the dot)
// UPDATE 2025/08/09
//				if (S[i].getAttribute('sName') == '*' || S[i].getAttribute('sName') == 'html' || S[i].getAttribute('sName') == 'body' || S[i].getAttribute('sName') == 'a' || S[i].getAttribute('sName') == 'h1' || S[i].getAttribute('sName') == 'ul' || S[i].getAttribute('sName') == 'li' || S[i].getAttribute('sName') == 'li.child' || S[i].getAttribute('sName') == 'optgroup' || S[i].getAttribute('sName') == 'labels' || S[i].getAttribute('sName').substring(0,1) == '.' || S[i].getAttribute('sName').substring(0,1) == '#') { sClass = ''; }
				if (S[i].getAttribute('sName') == '*' || S[i].getAttribute('sName') == 'html' || S[i].getAttribute('sName') == 'body' || S[i].getAttribute('sName') == 'a' || S[i].getAttribute('sName') == 'h1' || S[i].getAttribute('sName') == 'ul' || S[i].getAttribute('sName') == 'li' || S[i].getAttribute('sName') == 'optgroup' || S[i].getAttribute('sName') == 'option' || S[i].getAttribute('sName') == 'labels' || S[i].getAttribute('sName').substring(0,1) == '.' || S[i].getAttribute('sName').substring(0,1) == '#') { sClass = ''; }

				HTML += "\t\t" + sClass + S[i].getAttribute('sName') + " {\n\t\t\t";
				if (S[i].firstChild) { HTML += S[i].firstChild.data.replace(/\n$/g, '').replace(/\n/g, "\n\t\t\t"); }
				HTML += "\n\t\t}\n\n";
			}

			HTML += "	</style>\n" +
				"</head>\n" +
				"<body>\n\n" +
				"	<h1 id='h1Title_"+M.getAttribute('sName').replace(/ /g, '')+"'>"+M.getAttribute('sName')+"</h1>\n\n" +
				"	<ul id='ulButtons_"+M.getAttribute('sName').replace(/ /g, '')+"' class='Buttons'>\n";
// PHP - MIGRATE
			var G = XML.getElementsByTagName("group");
			for (i=0; i<G.length; i++) {				// process each group
				var O = G[i].getElementsByTagName("object");
				for (j=0; j<O.length; j++) {			// process each group object to find any HeaderButton!
					if (O[j].getAttribute('sClasses').indexOf('HeaderButton') > -1) {
						// perform some code adjustments
						var sClasses = O[j].getAttribute('sClasses').replace(/\./g, '');		// remove periods from ALL custom class names
						var sLabel = O[j].getAttribute('sLabel');
						var sTooltip = (O[j].getAttribute('sTooltip') == '') ? '' : O[j].getAttribute('sTooltip');
						var sName = O[j].getAttribute('sName') + '_' + M.getAttribute('sName').replace(/ /g, '');	// append the module name at the end of the object name (to prevent duplication of names if multiple modules are simultaneously)
						var Script = '';

						// process any javascript code
						var J = O[j].getElementsByTagName("javascript");
						for (k=0; k<J.length; k++)
							{ Script += ' '+J[k].getAttribute('sName')+'="'+J[k].firstChild.data+'"'; }

						sClasses = sClasses.replace('HeaderButton','');			// remove the class so as to not impose that classes' css on the object
						HTML += "		<li><input type='button' id='"+sName+"' value='"+sLabel+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />\n";
					}
				}
			}
// PHP - MIGRATE
// PHP - START (migrated)



			HTML += "	</ul>\n\n" +
				"	<div id='oTabs_" + M.getAttribute('sName').replace(/ /g, '') + document.getElementById('idGroups3_ModuleMaker').selectedIndex + "' class='Tab'>\n";
// LEFT OFF - change "class='container'" > "class='group'"

// MOVED 2025/09/03 - moved above to process "header" buttons
//			var G = XML.getElementsByTagName("group");
			for (i=0; i<G.length; i++) {				// add each group to the HTML
				nLine = -1;					// (re)set each iteration
				HTML += "\t\t<form id='"+G[i].getAttribute('sName')+"_"+M.getAttribute('sName').replace(/ /g, '')+"' class='Group'>\n" +
					"\t\t<ul>";
// LEFT OFF - remove the <ul> class value
				var O = G[i].getElementsByTagName("object");
				for (j=0; j<O.length; j++) {			// add each group object to the HTML
					if (O[j].getAttribute('sVisibility') == 'f') { continue; }			// if the object is for the front-end only, then skip processing it here
					if (O[j].getAttribute('sClasses').indexOf('HeaderButton') > -1) { continue; }	// we do NOT process this here, but above were the <ul class='Buttons'> is...

					// perform some code adjustments
					var sClasses = O[j].getAttribute('sClasses').replace(/\./g, '');		// remove periods from ALL custom class names
					var sPlaceholder = (O[j].getAttribute('sPlaceholder') == '') ? '' : O[j].getAttribute('sPlaceholder');
					var sTooltip = (O[j].getAttribute('sTooltip') == '') ? '' : O[j].getAttribute('sTooltip');
					var sName = O[j].getAttribute('sName') + '_' + M.getAttribute('sName').replace(/ /g, '');	// append the module name at the end of the object name (to prevent duplication of names if multiple modules are simultaneously)

					// store all the javascript events for the object
					bBlur = false;									// if the onBlur event was processed
					bDate = false;									// if the calendar toggle code has been added for applicable textboxes
					bHideBlur = false;								// if the UI cleanup code has been added for applicable textboxes
					bHideClick = false;
					var Script = '';
					var J = O[j].getElementsByTagName("javascript");
					for (k=0; k<J.length; k++) {
						if (J[k].getAttribute('bParent') == 'false') { continue; }		// skip any javascript meant for children

						Script += ' '+J[k].getAttribute('sName')+'="';

						if (O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sClasses').indexOf('infobox') == -1) {
							// if we've cycled to an 'onBlur' event, then...
							if (J[k].getAttribute('sName') == 'onBlur') {
// REMOVED 2025/09/03 - these are no longer being added here, but in the submission function
//								if (O[j].getAttribute('sValidate') != '') {		// if there is a validate string for the object...
//									Script += "Security('Validate',this,'"+O[j].getAttribute('sValidate')+"','"+(O[j].getAttribute('sLabel') != '' ? O[j].getAttribute('sLabel') : sPlaceholder)+"',1); "+J[k].firstChild.data+'"';
//									bBlur = true;
//								}
								if (O[j].getAttribute('sClasses').indexOf('searchable') > -1) {		// if it is a searchable field...
									Script += ((Script == '') ? '' : ' ') + "document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';";
									bHideBlur = true;
								}

							// if we've cycled to an 'onClick' event -AND- we are dealing with a textbox, then...
							} else if (J[k].getAttribute('sName') == 'onClick') {
								if (O[j].getAttribute('sType') == 'e') {		// if it is a date entry...
									Script += "Project('Calendar',event); "+J[k].firstChild.data+'"';
									bDate = true;
								}
								if (O[j].getAttribute('sClasses').indexOf('searchable') > -1) {		// if it is a searchable field...
									Script += ((Script == '') ? '' : ' ') + "document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';";
									bHideClick = true;
								}

							// if we've cycled to an 'onClick' event -AND- we are dealing with a textbox -AND- it is a searchable field, then...
							} else if (J[k].getAttribute('sName') == 'onKeyUp' && O[j].getAttribute('sClasses').indexOf('searchable') > -1)
								{ Script += "if (!Search('able','"+sName+"','oMatches_"+M.getAttribute('sName')+"','oMatchedID_"+M.getAttribute('sName')+"')){return true;} "+J[k].firstChild.data+'"'; }
						// otherwise, we need to add the saved Javascript code
						} else { Script += J[k].firstChild.data+'"'; }
					}
// UPDATED 2025/06/12
//					// if the 'onBlur' event was not added above, check that we need to add it now
//					if (! bBlur && O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sValidate') != '')
//						{ Script += " onBlur=\"Security('Validate',this,'"+O[j].getAttribute('sValidate')+"','"+O[j].getAttribute('sLabel')+"',1);\""; }
//					// if the 'onBlur' event was not added above, check that we need to add it now
//					if (! bHideBlur && O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sClasses').indexOf('searchable') > -1)
//						{ Script += " onBlur=\"document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';\""; }
//					// if the 'onClick' event was not added above, check that we need to add it now
//					if (! bDate && O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sType') == 'e')
//						{ Script += " onClick=\"Project('Calendar',event);\""; }
//					// if the 'onClick' event was not added above, check that we need to add it now
//					if (! bHideClick && O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sClasses').indexOf('searchable') > -1)
//						{ Script += " onClick=\"document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';\""; }
					if (O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sClasses').indexOf('infobox') == -1) {
// REMOVED 2025/09/03 - these are no longer being added here, but in the submission function
//						// if the 'onBlur' event was not added above, check that we need to add it now
//						if (! bBlur && O[j].getAttribute('sValidate') != '')
//							{ bBlur = true; 	Script += " onBlur=\"Security('Validate',this,'"+O[j].getAttribute('sValidate')+"','"+(O[j].getAttribute('sLabel') != '' ? O[j].getAttribute('sLabel') : sPlaceholder)+"',1);"; }
						// if the 'onBlur' event was not added above, check that we need to add it now
						if (! bHideBlur && O[j].getAttribute('sClasses').indexOf('searchable') > -1)
							{ bHideBlur = true;	Script += (bBlur ? ' ' : ' onBlur="') + "document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';"; }
						if (bBlur || bHideBlur) { Script += '"'; }

						// if the 'onClick' event was not added above, check that we need to add it now
						if (! bDate && O[j].getAttribute('sType') == 'e')
							{ bDate = true; 	Script += " onClick=\"Project('Calendar',event);"; }
						// if the 'onClick' event was not added above, check that we need to add it now
						if (! bHideClick && O[j].getAttribute('sClasses').indexOf('textbox') > -1 && O[j].getAttribute('sClasses').indexOf('searchable') > -1)
							{ bHideClick = true;	Script += (bDate ? ' ' : ' onClick="') + "document.getElementById('oMatches_"+M.getAttribute('sName')+"').style.display='none';"; }
						if (bDate || bHideClick) { Script += '"'; }
					}

					// add any 'tag' value (unless it's a searchable textbox)
					if (O[j].getAttribute('sTag') != '' && O[j].getAttribute('sClasses').indexOf('textbox') == -1 && O[j].getAttribute('sClasses').indexOf('searchable') == -1) { Script += ' '+O[j].getAttribute('sTag'); }

					// if we need to add a new line, then do so!
					if (nLine != parseInt(O[j].getAttribute('nLine'))) {
						// if we have labels for the objects on a line (that's not a button since that goes for its value), then we need to surround with HTML tags
						if (LBLS != '') { LBLS = '<labels>'+LBLS+'</labels>'; }			// if we have labels for the objects on a line, then we need to surround with HTML tags
						if (OBJS == '' && LBLS != '') { OBJS = '&nbsp;'; }			// if the entry is in the <labels> and not in the body, then we need to add a space
//alert('adding a new line |'+LBLS+'|'+OBJS+'|');

						nLine = parseInt(O[j].getAttribute('nLine'));

						if (O[j].getAttribute('sClasses').indexOf('hiddenline') > -1) { HIDE = " class='hiddenline "+sName+"'"; }

						if (! bSeparate) { HTML += LBLS+OBJS+"\n\t\t\t<li"+HIDE+">"; }
						else { HTML += LBLS+"&nbsp;\n\t\t\t<li>"+OBJS+"\n\t\t\t<li"+HIDE+">"; }

						// reset variables
						OBJS = '';
						LBLS = '';
						HIDE = '';
						bSeparate = false;
					}

					// construct the <labels> for the line (excluding buttons since the sLabel is its text, images/videos since the sLabel is placed elsewhere)
					// NOTES: 
					//	this MUST come below the appendage of a new <li> (in the code block above)
					//	checkboxes and radio buttons use their 'placeholder' value as their <label> values
					//	buttons and checkboxes can be included in the <labels> by giving it that css class
// UPDATED 2025/06/10 - we use the placeholder instead of label for checkboxes/radio
//					if (O[j].getAttribute('sClasses').indexOf('checkbox') == -1 && O[j].getAttribute('sClasses').indexOf('radio') == -1 && O[j].getAttribute('sLabel') != '')
// UPDATED 2025/06/17 - we can use the 'labels' class to place objects there
//					if (O[j].getAttribute('sLabel') != '' && O[j].getAttribute('sClasses').indexOf('buttonlabels') == -1)
					if (O[j].getAttribute('sLabel') != '' && O[j].getAttribute('sClasses').indexOf('button') == -1 && O[j].getAttribute('sClasses').indexOf('image') == -1 && O[j].getAttribute('sClasses').indexOf('video') == -1) {
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1)
							{ LBLS += (LBLS == '') ? O[j].getAttribute('sLabel') : ', '+O[j].getAttribute('sLabel'); }
						if (O[j].getAttribute('sClasses').indexOf('separate') != -1)
							{ bSeparate = true; }
					}

					// NOTE: this MUST come here and not at the top
// REMOVED 2025/06/10 - this needs to be assigned
//					if (OBJS != '') { sClasses += ' space'; }					// add the 'space' class for multiple inline objects

					// process the (parental) object
					if (O[j].getAttribute('sClasses').indexOf('checkbox') > -1) {
						// if we are processing a boolean radio button group, then...
						if (O[j].getAttribute('sType') == 'b') {
							if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
								OBJS += "<input type='checkbox' id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+sName+"' class='checkboxlabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>";
							} else {
								sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
								LBLS += "<input type='checkbox' id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+sName+"' class='checkboxlabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>";
							}
						// otherwise, we have a list so process the "parent"
						} else {
							if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
								OBJS += "<input type='checkbox' id='"+sName+"' value='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+sName+"' class='checkboxlabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>";
							} else {
								sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
								LBLS += "<input type='checkbox' id='"+sName+"' value='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+sName+"' class='checkboxlabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>";
							}
						}
					} else if (O[j].getAttribute('sClasses').indexOf('radio') > -1) {
						// if we are processing a boolean radio button group, then...
						if (O[j].getAttribute('sType') == 'b') {
							OBJS += "<input type='radio' id='"+sName+"0' name='"+sName+"' value='true' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='true' class='radiolabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder').substring(0,O[j].getAttribute('sPlaceholder').indexOf('|'))+"</label>" +
								"<input type='radio' id='"+sName+"1' name='"+sName+"' value='false' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='false' class='radiolabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder').substring(O[j].getAttribute('sPlaceholder').indexOf('|')+1)+"</label>";
						// otherwise, we have a list so process the "parent"
						} else { OBJS += "<input type='radio' id='"+sName+"0' name='"+sName+"' value='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+O[j].getAttribute('sValue')+"' class='radiolabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>"; }
					} else if (O[j].getAttribute('sClasses').indexOf('image') > -1) {
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
							OBJS += "<img id='"+sName+"' src='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' alt=\""+sPlaceholder+"\" title=\""+sTooltip+"\""+Script+" />";
						} else {
							sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
							LBLS += "<img id='"+sName+"' src='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' alt=\""+sPlaceholder+"\" title=\""+sTooltip+"\""+Script+" />";
						}
						if (O[j].getAttribute('sLabel') != '')
							{ LBLS += "<label class='imageLabel' title=\""+sTooltip+"\""+Script+">"+sLabel+"</label>"; }
					} else if (O[j].getAttribute('sClasses').indexOf('video') > -1) {
// VER2 - implement video
						if (O[j].getAttribute('sLabel') != '')
							{ LBLS += "<label class='videoLabel' title=\""+sTooltip+"\""+Script+">"+sLabel+"</label>"; }
					} else if (O[j].getAttribute('sClasses').indexOf('button') > -1) {
// UPDATED 2025/06/17 - we can use the 'labels' class to place objects there
//						if (O[j].getAttribute('sClasses').indexOf('buttonlabels') == -1)
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
							OBJS += "<input type='button' id='"+sName+"' value='"+O[j].getAttribute('sLabel')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />";
						} else {
							sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
							LBLS += "<input type='button' id='"+sName+"' value='"+O[j].getAttribute('sLabel')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />";
						}
					} else if (O[j].getAttribute('sClasses').indexOf('combobox') > -1) {
						OBJS += "<select id='"+sName+"' size='2' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />\n";
						// if we are processing a boolean object, then...
						if (O[j].getAttribute('sType') == 'b') {
							OBJS += "\t\t\t\t<option value='true'>"+O[j].getAttribute('sPlaceholder').substring(0,O[j].getAttribute('sPlaceholder').indexOf('|'))+"</option>\n" +
								"\t\t\t\t<option value='false'>"+O[j].getAttribute('sPlaceholder').substring(O[j].getAttribute('sPlaceholder').indexOf('|')+1)+"</option>\n";
						}
					} else if (O[j].getAttribute('sClasses').indexOf('listbox') > -1) {
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
							OBJS += "<select id='"+sName+"' size='1' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />\n";
							// if we are processing a boolean object, then...
							if (O[j].getAttribute('sType') == 'b') {
								OBJS += "\t\t\t\t<option value='true'>"+O[j].getAttribute('sPlaceholder').substring(0,O[j].getAttribute('sPlaceholder').indexOf('|'))+"</option>\n" +
									"\t\t\t\t<option value='false'>"+O[j].getAttribute('sPlaceholder').substring(O[j].getAttribute('sPlaceholder').indexOf('|')+1)+"</option>\n";
							}
						} else {
							sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
							LBLS += "<select id='"+sName+"' size='1' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" />\n";
							// if we are processing a boolean object, then...
							if (O[j].getAttribute('sType') == 'b') {
								LBLS += "\t\t\t\t<option value='true'>"+O[j].getAttribute('sPlaceholder').substring(0,O[j].getAttribute('sPlaceholder').indexOf('|'))+"</option>\n" +
									"\t\t\t\t<option value='false'>"+O[j].getAttribute('sPlaceholder').substring(O[j].getAttribute('sPlaceholder').indexOf('|')+1)+"</option>\n";
							}
						}
					} else if (O[j].getAttribute('sClasses').indexOf('passwordtoggle') > -1) {
						OBJS += "<img src='"+O[j].getAttribute('sValue')+"' class='"+sClasses+"' title='"+sTooltip+"' onClick=\"Security('TogglePassword','Password')\" />";
					} else if (O[j].getAttribute('sClasses').indexOf('password') > -1) {
						OBJS += "<input type='password' id='"+sName+"' class='"+sClasses+"' maxlength='"+O[j].getAttribute('nMaxLength')+"' title=\""+sTooltip+"\""+Script+" /><input type='password' id='confirm_"+M.getAttribute('sName')+"' class='"+sClasses+" space' maxlength='"+O[j].getAttribute('nMaxLength')+"' title=\"Re-type the same password to confirm it was entered correctly\""+Script+" />";
					} else if (O[j].getAttribute('sClasses').indexOf('infobox') > -1) {		// WARNING: this MUST come BEFORE the textbox indexOf (since span's can have related textbox css assignments [e.g. textbox12])
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
							OBJS += "<span id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\">&nbsp;</span>";
						} else {
							sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
							LBLS += "<span id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\">&nbsp;</span>";
						}
					} else if (O[j].getAttribute('sClasses').indexOf('textbox') > -1) {
						if (O[j].getAttribute('sClasses').indexOf('labels') == -1) {
							if (O[j].getAttribute('sClasses').indexOf('searchable') > -1)
								{ OBJS += "<select id='oMatches_"+M.getAttribute('sName')+"' size='10' class='matches' onChange=\"Search('Select','oMatches_"+M.getAttribute('sName')+"','oMatchedID_"+M.getAttribute('sName')+"','"+sName+"',function(){"+O[j].getAttribute('sTag')+"});\"></select><input type='hidden' id='oMatchedID_"+M.getAttribute('sName')+"' value='0' />"; }
// LEFT OFF - figure out how to automatically add the Search('Submit') call to the textbox onKeyUp event; prompt with three confirm() prompts asking: db table name, db column name, 
							OBJS += "<input type='textbox' id='"+sName+"' class='"+sClasses+"' value=\""+O[j].getAttribute('sValue')+"\" maxlength='"+O[j].getAttribute('nMaxLength')+"' placeholder=\""+sPlaceholder+"\" title=\""+sTooltip+"\""+Script+" />";
						} else {
							sClasses = sClasses.replace('labels','');		// remove the class so as to not impose that classes' css on the object
							if (O[j].getAttribute('sClasses').indexOf('searchable') > -1)
								{ LBLS += "<select id='oMatches_"+M.getAttribute('sName')+"' size='10' class='matches' onChange=\"Search('Select','oMatches_"+M.getAttribute('sName')+"','oMatchedID_"+M.getAttribute('sName')+"','"+sName+"',function(){"+O[j].getAttribute('sTag')+"});\"></select><input type='hidden' id='oMatchedID_"+M.getAttribute('sName')+"' value='0' />"; }
							LBLS += "<input type='textbox' id='"+sName+"' class='"+sClasses+"' value=\""+O[j].getAttribute('sValue')+"\" maxlength='"+O[j].getAttribute('nMaxLength')+"' placeholder=\""+sPlaceholder+"\" title=\""+sTooltip+"\""+Script+" />";
						}
					} else if (O[j].getAttribute('sClasses').indexOf('textarea') > -1) {
						OBJS += "<textarea id='"+sName+"' class='"+sClasses+"' maxlength='"+O[j].getAttribute('nMaxLength')+"' placeholder=\""+sPlaceholder+"\" title=\""+sTooltip+"\""+Script+">"+O[j].getAttribute('sValue')+"</textarea>";
					} else if (O[j].getAttribute('sClasses').indexOf('table') > -1) {
						OBJS += "<table id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+"></table>";
					}

// VER2 - can the below code be merged above since there's a lot of duplication of code between the two
					// process any object children
					var C = O[j].getElementsByTagName("child");
					for (l=0; l<C.length; l++) {
						let nIndex = l+1;		// since the parent would have an index of 0, we need to increase 'l' by 1 here
						let sLabel = (C[l].getAttribute('sLabel') != '') ? C[l].getAttribute('sLabel') : O[j].getAttribute('sLabel');
						    sTooltip = (C[l].getAttribute('sTooltip') != '') ? C[l].getAttribute('sTooltip') : O[j].getAttribute('sTooltip');
						    sClasses = (C[l].getAttribute('sClasses') != '') ? C[l].getAttribute('sClasses') : O[j].getAttribute('sClasses');

						// store all the javascript events for the object
						// NOTE: we only need minimal script storage here since there are limited objects that can be children to a parent object
						Script = '';
						var J = C[l].getElementsByTagName("javascript");
						for (k=0; k<J.length; k++)
							{ Script += ' '+J[k].getAttribute('sName')+'="'+J[k].firstChild.data+'"'; }

						// add any 'tag' value
						if (C[l].getAttribute('sTag') != '') { Script += ' '+C[l].getAttribute('sTag'); }

						// perform some code adjustments
						sClasses = sClasses.replace(/\./g, '');		// remove periods from ALL custom class names

// REMOVED 2025/06/13 - checkboxes don't need to have children like radio buttons
//						if (O[j].getAttribute('sClasses').indexOf('checkbox') > -1) {
//							// if we are processing a boolean radio button group, then...
//							if (O[j].getAttribute('sType') == 'b')
//								{ OBJS += "<input type='checkbox' id='"+sName+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+sName+"' class='checkboxlabel' title=\""+sTooltip+"\">"+O[j].getAttribute('sPlaceholder')+"</label>"; }
//							else
//								{ OBJS += "<input type='checkbox' id='"+C[l].getAttribute('sName')+"_"+M.getAttribute('sName')+"' value='"+C[l].getAttribute('sValue')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+C[l].getAttribute('sName')+"_"+M.getAttribute('sName')+"' class='checkboxlabel' title=\""+sTooltip+"\">"+C[l].getAttribute('sPlaceholder')+"</label>"; }
//						} else if (O[j].getAttribute('sClasses').indexOf('radio') > -1) {
						if (O[j].getAttribute('sClasses').indexOf('radio') > -1) {
							// if we are processing a boolean radio button group, then...
							if (O[j].getAttribute('sType') == 'b') {
								OBJS += "<input type='radio' id='"+sName+"0' name='"+sName+"' value='true' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='true' class='radiolabel' title=\""+sTooltip+"\">"+C[l].getAttribute('sPlaceholder').substring(0,C[l].getAttribute('sPlaceholder').indexOf('|'))+"</label>" +
									"<input type='radio' id='"+sName+"1' name='"+sName+"' value='false' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='false' class='radiolabel' title=\""+sTooltip+"\">"+C[l].getAttribute('sPlaceholder').substring(C[l].getAttribute('sPlaceholder').indexOf('|')+1)+"</label>";
							// otherwise, we have a list so process the "child"
							} else { OBJS += "<input type='radio' id='"+sName+nIndex.toString()+"' name='"+sName+"' value='"+C[l].getAttribute('sValue')+"' class='"+sClasses+"' title=\""+sTooltip+"\""+Script+" /><label for='"+C[l].getAttribute('sValue')+"' class='radiolabel' title=\""+sTooltip+"\">"+C[l].getAttribute('sPlaceholder')+"</label>"; }
// DEV NOTE: if an image/video has a child of an object with a '{image|video}label' class applied, it gets appended to the listing (so that images and videos can have associated text)
// REMOVED 2025/09/04 - these are NOT assignable classes
//						} else if (O[j].getAttribute('sClasses').indexOf('image') > -1 && C[l].getAttribute('sClasses').indexOf('imageLabel') > -1)
//							{ OBJS += "<label class='"+sClasses+"' title=\""+sTooltip+"\""+Script+">"+sLabel+"</label>"; }
//						else if (O[j].getAttribute('sClasses').indexOf('video') > -1 && C[l].getAttribute('sClasses').indexOf('videoLabel') > -1)
//							{ OBJS += "<label class='"+sClasses+"' title=\""+sTooltip+"\""+Script+">"+sLabel+"</label>"; }
						} else if (O[j].getAttribute('sClasses').indexOf('combobox') > -1 || O[j].getAttribute('sClasses').indexOf('listbox') > -1)
							{ OBJS += "\t\t\t\t<option value='"+C[l].getAttribute('sValue')+"' "+C[l].getAttribute('sTag')+">"+C[l].getAttribute('sLabel')+"</option>\n"; }
					}

					// add a trailing tag is the object is a combo or listbox
					if (O[j].getAttribute('sClasses').indexOf('combobox') > -1 || O[j].getAttribute('sClasses').indexOf('listbox') > -1) { OBJS += "\t\t\t    </select>"; }
				}

				// if we have labels for the objects on a line, then we need to surround with HTML tags
				if (LBLS != '') { LBLS = '<labels>'+LBLS+'</labels>'; }
				if (OBJS == '' && LBLS != '') { OBJS = '&nbsp;'; }			// if the entry is in the <labels> and not in the body, then we need to add a space
//alert('adding TO THE line |'+LBLS+'|'+OBJS+'|');

				HTML += LBLS+OBJS+"\n\t\t</ul>" +
					"\n\t\t</form>\n";

				LBLS = '';
				OBJS = '';
			}
// -- SNIP --

			HTML += "\t</div>\n\n" +
				"</body>\n" +
				"</html>\n";

			document.getElementById('sPreview_ModuleMaker').value = HTML;
			document.getElementById('oPreview_ModuleMaker').srcdoc = HTML;

			break;










		// --- THEMES TAB ---


		// Load the Saved Themes
		case "LoadThemes":		// loads all the saved themes						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
//			var oModules = document.getElementById('idModules_ModuleMaker');
//			var oTabs = document.getElementById('idTabs_ModuleMaker');
	//		var oGroups = document.getElementById('idGroups3_ModuleMaker');
//			var oObjects = document.getElementById('idObjects_ModuleMaker');
			var oThemes = document.getElementById('idThemes_ModuleMaker');
	//		var oStyles = document.getElementById('idStyles_ModuleMaker');
//			var oCreate = document.getElementById('sGroups_ModuleMaker');

			// reset/clear this listbox back to defaults
			oThemes.selectedIndex = 0;									//   reset the Themes to 'Select...'
			oThemes.options.length = 2;									//   erase any custom Themes

			// en/disable the associated objects
// UPDATED 2025/07/24 - this only runs once during the init of the module, so it will just be enable
//			var bDisabled = (oGroups.selectedIndex > 0) ? false : true;
// REMOVED 2025/07/25 - these always need to be enabled
//			var bDisabled = false;
//			var sObjects = new Array('idThemes_ModuleMaker','idStyles_ModuleMaker');
//
//			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
//				let oAdjust = document.getElementById(sObjects[i]);
//				oAdjust.disabled = bDisabled;
//				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
//			}

// REMOVED 2025/08/08 - this never actually does anything
//			ModuleMaker('LoadTheme');				// do a 'waterfall' event to disable the Themes

// REMOVED 2025/07/24 - this only runs once during the init of the module, so it will just be enable
			// do nothing if there are no Groups and the selected Objects is 'Select...'
//			if (oGroups.selectedIndex < 1) {	// && oOrder.selectedIndex == 0
//alert('exiting loading themes');
// return false; }






			// default value assignments
			if (arguments.length < 2) { arguments[1] = ''; }
			if (arguments.length < 3) { arguments[2] = ''; }

// UPDATED - 2025/07/21
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

//alert('loading themes');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=themes&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID')),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=themes&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID')),'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)',oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadThemes":		// success!
			var T = XML.getElementsByTagName("theme");
			for (i=0; i<T.length; i++)				// add all the modules currently installed to the last listbox
				{ Listbox('AddOption','idThemes_ModuleMaker', T[i].getAttribute('id'), T[i].getAttribute('sName')); }
			break;




// LEFT OFF - this actually never gets called (other than the module init where it just exits) and can be deleted
// DEPRECATED
		// Load the Selected Theme Styles
		case "LoadTheme":		// loads all the saved styles for the selected theme			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']

// LEFT OFF - complete the code below to work with this function
//			var oModules = document.getElementById('idModules_ModuleMaker');
//			var oGroups = document.getElementById('idGroups_ModuleMaker');
//			var oObjects = document.getElementById('idObjects_ModuleMaker');
			var oStyles = document.getElementById('idStyles_ModuleMaker');
			var oCreate = document.getElementById('sStyles_ModuleMaker');

			// reset/clear form objects back to defaults
//			document.getElementById('idObjects2_ModuleMaker').options.length = 0;			// reset the Objects list to blank
			document.getElementById('idStyling_ModuleMaker').options.length = 0;			// reset the Styles list to blank

	// REMOVED 2025/0725 - these need to always be enabled
	//		// en/disable the associated objects
	//		var bDisabled = (oStyles.selectedIndex > 1) ? false : true;
	//		if (oStyles.selectedIndex < Listbox('CountOptions','idStyles_ModuleMaker','Application')+1)
	//			{ var sObjects = new Array('objStylesSave_ModuleMaker','sCSS_ModuleMaker'); }
	//		else
// REMOVED 2025/07/23 - consolidated to just one object
//				{ var sObjects = new Array('objStylesSave_ModuleMaker','objStylingAdd_ModuleMaker','objStylingDel_ModuleMaker','idObjects2_ModuleMaker','idStyling_ModuleMaker','sCSS_ModuleMaker'); }
	//			{ var sObjects = new Array('objStylesSave_ModuleMaker','objStylingAdd_ModuleMaker','objStylingDel_ModuleMaker','idObjects3_ModuleMaker','idStyling_ModuleMaker','sCSS_ModuleMaker'); }

	//		for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
	//			let oAdjust = document.getElementById(sObjects[i]);
	//			oAdjust.disabled = bDisabled;
	//			oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
	//		}

			// toggle the 'Create Object' inputs depending on the Object selection
			oCreate.value = '';
			oCreate.style.display = (oStyles.selectedIndex == 1) ? 'block' : 'none';
//			if (oGroups.selectedIndex < 2 || oObjects.selectedIndex < 2) {
			if (oStyles.selectedIndex < 2) {
				oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
				oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
				if (oStyles.selectedIndex == 0) {
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				} else if (oStyles.selectedIndex == 1) {
					oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
				}
//			} else if (oGroups.selectedIndex > 1 && oObjects.selectedIndex > 1) {
			} else if (oStyles.selectedIndex > 1) {
				oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
				oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
				oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
			}

			// erase all the <option> classes for the 'Language' object
//			Listbox('OptionClass','sLanguage_ModuleMaker','delete','data','*');

			// do a 'waterfall' event to en/disable the subsequent listboxes
//			ModuleMaker('LoadActions','','','');

			// if the Groups is 'Select...' or 'New...' -OR- the same with Objects, then no need to process anything
			if (oStyles.selectedIndex < 2) {
//alert('exiting loading theme');
 return false; }



			var oClicked = (arguments.length < 3) ? '' : arguments[2];

			// do NOT process this function if 'New' was selected
// UPDATED 2025/08/08
//			if (document.getElementById('idThemes_ModuleMaker').selectedIndex == 1 || document.getElementById('idGroups3_ModuleMaker').selectedIndex == 0) {
			if (document.getElementById('idThemes_ModuleMaker').selectedIndex == 1) {
		//		document.getElementById('idStyles_ModuleMaker').className += ' disabled';
		//		document.getElementById('idStyles_ModuleMaker').disabled = true;
//				document.getElementById('objStylesSave_ModuleMaker').className += ' disabled';
//				document.getElementById('objStylesSave_ModuleMaker').disabled = true;
//				document.getElementById('idObjects2_ModuleMaker').className += ' disabled';
//				document.getElementById('idObjects2_ModuleMaker').disabled = true;
//				document.getElementById('objStylingAdd_ModuleMaker').className += ' disabled';
//				document.getElementById('objStylingAdd_ModuleMaker').disabled = true;
//				document.getElementById('objStylingDel_ModuleMaker').className += ' disabled';
//				document.getElementById('objStylingDel_ModuleMaker').disabled = true;
//				document.getElementById('sCSS_ModuleMaker').className += ' disabled';
//				document.getElementById('sCSS_ModuleMaker').disabled = true;
				return false;
		//	} else {
		//		document.getElementById('idStyles_ModuleMaker').className = document.getElementById('idStyles_ModuleMaker').className.replace(/ disabled/g, '');
		//		document.getElementById('idStyles_ModuleMaker').disabled = false;
//				document.getElementById('objStylesSave_ModuleMaker').className = document.getElementById('objStylesSave_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('objStylesSave_ModuleMaker').disabled = false;
//				document.getElementById('idObjects2_ModuleMaker').className = document.getElementById('idObjects2_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('idObjects2_ModuleMaker').disabled = false;
//				document.getElementById('objStylingAdd_ModuleMaker').className = document.getElementById('objStylingAdd_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('objStylingAdd_ModuleMaker').disabled = false;
//				document.getElementById('objStylingDel_ModuleMaker').className = document.getElementById('objStylingDel_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('objStylingDel_ModuleMaker').disabled = false;
//				document.getElementById('sCSS_ModuleMaker').className = document.getElementById('sCSS_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('sCSS_ModuleMaker').disabled = false;
			}
//alert('loading theme');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups3_ModuleMaker').value)+'&bChildren=0','','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=objects&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&fkGroups='+escape(document.getElementById('idGroups3_ModuleMaker').value)+'&bChildren=0&sOrder=nIndex&sInclude=visible','','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!load!,>objects<,(sUsername),(sSessionID),&fkGroups='+escape(document.getElementById('idGroups3_ModuleMaker').value)+'&bChildren=0&sOrder=nIndex&sInclude=visible',oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadTheme":		// success!
//			document.getElementById('idObjects2_ModuleMaker').options.length = 0;		// clear any prior values
			var O = XML.getElementsByTagName("object");
			for (i=0; i<O.length; i++)				// add all the modules currently installed to the last listbox
// REMOVED 2025/07/23 - consolidated to just one object
//				{ Listbox('AddOption','idObjects2_ModuleMaker', O[i].getAttribute('id'), O[i].getAttribute('sName')); }
				{ Listbox('AddOption','idObjects3_ModuleMaker', O[i].getAttribute('id'), O[i].getAttribute('sName')); }
			break;




		// Save the New Theme
		case "SaveTheme":		// saves the new theme							EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			// perform some safety checks
// REMOVED 2025/08/13 - no longer applies since the module got re-arranged
//			if (document.getElementById('idGroups3_ModuleMaker').selectedIndex == 0) {
//				Project(_sProjectUI,'fail',"You must select a group before creating a theme.");
//				return false;
//			}
			if (document.getElementById('sThemes_ModuleMaker').style.display == 'block' && document.getElementById('sThemes_ModuleMaker').value == '') {
				Project(_sProjectUI,'fail',"You must enter a theme name before continuing.");
				return false;
			}
			if (document.getElementById('idThemes_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idThemes_ModuleMaker',document.getElementById('sThemes_ModuleMaker').value,'text')) {
				Project(_sProjectUI,'fail',"A theme with that name already exists.");
				return false;
			}
			if (! Security('Validate','sThemes_ModuleMaker','a-zA-Z0-9 _-','Theme Name')) { return false; }

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
			var id = (document.getElementById('idThemes_ModuleMaker').value == '+') ? '%2B' : escape(document.getElementById('idThemes_ModuleMaker').value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=theme&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id,'formDesign_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=theme&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id,'formDesign_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/08/13
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formDesign_ModuleMaker');
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sName='+escape(document.getElementById('sThemes_ModuleMaker').value),oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_SaveTheme":
			// send a notification to the user
			Project(_sProjectUI,'succ');

			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
				// add the new theme to the listbox and select it
				Listbox('AddOption','idThemes_ModuleMaker', DATA['id'], document.getElementById('sThemes_ModuleMaker').value, '', '', true);
				document.getElementById('sThemes_ModuleMaker').value = '';
				document.getElementById('sThemes_ModuleMaker').style.display = 'none';
			} else {									// otherwise this is an UPDATE event, so...
				// replace the old value with the new one
				Listbox('ReplaceOption','idThemes_ModuleMaker',document.getElementById('idThemes_ModuleMaker').value,document.getElementById('sThemes_ModuleMaker').value);
				document.getElementById('sThemes_ModuleMaker').value = '';
				document.getElementById('sThemes_ModuleMaker').style.display = 'none';
			}

			// update the styles listing
			ModuleMaker('LoadStyles');

			// adjust the rest of the form objects
			ModuleMaker('AdjustForm',null,'idThemes_ModuleMaker','sThemes_ModuleMaker','edited');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Theme
		case "DisableTheme":		// "delete" the selected theme						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			if (document.getElementById('idThemes_ModuleMaker').selectedIndex == 0) {
				Project(_sProjectUI,'fail',"The default theme is necessary and can not be deleted.");
				return false;
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableTheme":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('RemoveOption','idThemes_ModuleMaker');
			document.getElementById('idThemes_ModuleMaker').selectedIndex = 0;

			// update the themes information
			ModuleMaker('LoadThemes',function(){
				ModuleMaker('LoadStyles',function(){
// REMOVED 2025/08/29 - these are now part of LoadStyles
//					Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects',2,1);
//					Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom',0,'*');
				},'idStyles_ModuleMaker','');
			});

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
			ModuleMaker('AdjustForm',null,'idThemes_ModuleMaker','sThemes_ModuleMaker','edited');

// this is called the loadstyles
			// update the rendering
//			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
//				{
//alert('updating the render - disabletheme');
//			ModuleMaker('RenderLayout'); }
			break;










		// Load the Saved Styles
		case "LoadStyles":		// loads all the saved styles						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
		   // arguments[3]		[string] the index of the listbox					'2'			['']
			var sIndex = (arguments.length < 4) ? '' : arguments[3];




//			var oModules = document.getElementById('idModules_ModuleMaker');
//			var oGroups = document.getElementById('idGroups_ModuleMaker');
// REMOVED 2025/07/23 - consolidated to just one object
//			var oObjects = document.getElementById('idObjects2_ModuleMaker');
			var oObjects = document.getElementById('idObjects3_ModuleMaker');
	//		var oStyles = document.getElementById('idStyles_ModuleMaker');
			var oThemes = document.getElementById('idThemes_ModuleMaker');
			var oCreate = document.getElementById('sThemes_ModuleMaker');

	//		// reset/clear form objects back to defaults
	//		document.getElementById('idStyling_ModuleMaker').options.length = 0;			// reset the Styles list to blank
//			document.getElementById('idObjects2_ModuleMaker').options.length = 0;				// reset the Objects list to blank
//ModuleMaker('AdjustForm','','','sThemes_ModuleMaker','styles');

			if (sIndex == '') {
if (1 == 0) {
				// en/disable the associated objects
				var bDisabled = (oObjects.selectedIndex > 0) ? false : true;
	//			if (oStyles.selectedIndex < Listbox('CountOptions','idStyles_ModuleMaker','Application')+1)
	//				{ var sObjects = new Array('objStylesSave_ModuleMaker','sCSS_ModuleMaker'); }
	//			else
	//				{ var sObjects = new Array('objStylesSave_ModuleMaker','objStylingAdd_ModuleMaker','objStylingDel_ModuleMaker','idObjects2_ModuleMaker','idStyling_ModuleMaker','sCSS_ModuleMaker'); }
				var sObjects = new Array('idStyles3_ModuleMaker');

				for (let i=0; i<sObjects.length; i++) {							// performs the actual en/disabling of the objects listed above
					let oAdjust = document.getElementById(sObjects[i]);
					oAdjust.disabled = bDisabled;
					oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
				}
}

				// toggle the 'Create Module' inputs depending on the Modules selection
				oCreate.value = '';
				oCreate.style.display = (oThemes.selectedIndex == 1) ? 'block' : 'none';
				if (oThemes.selectedIndex < 2) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oThemes.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oThemes.selectedIndex == 1) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-26px';
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oThemes.selectedIndex > 1) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}
			}


			// do NOT process this function if 'Select...' or 'New' was selected from the list
			if (document.getElementById('idThemes_ModuleMaker').selectedIndex == 1) {
//alert('NOT loading actions since theme index == 1 (New...)');
// LEFT OFF - remove all the saved styles
oCreate.focus();
 return false; }
//alert('loading actions; arguments count |'+arguments.length+'|');



			// default value assignments
			if (arguments.length < 3) { arguments[2] = ''; }
			if (arguments.length < 4) { arguments[3] = ''; }

// UPDATED 2025/07/25
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable
//alert('loading styles');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=styles&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idThemes_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=styles&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idThemes_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadStyles":		// success!
			var oStyles = document.getElementById('idStyles_ModuleMaker');
			oStyles.selectedIndex = 0;		// now that these values are reset, select the first one in the list
//alert('entry count (pre) |'+oStyles.options.length+'|');
//			document.getElementById('ogCustom_ModuleMaker').innerHTML = '';			// erase any custom styles that were part of the selected theme
//alert('entry count (post) |'+oStyles.options.length+'|');

			// reset the <select>
			ModuleMaker('AdjustForm',null,null,null,'styles');

// UPDATED 2025/07/22 - we only need +1 since the index below starts at 0
//			var nPredefined = 2 + Listbox('CountOptions',oStyles,'Application') + Listbox('CountOptions',oStyles,'Objects');
// UPDATED 2025/08/11 - we don't need the +1 since j=2 to start with
//			var nPredefined = 1 + Listbox('CountOptions',oStyles,'Application') + Listbox('CountOptions',oStyles,'Objects');
			var nPredefined = Listbox('CountOptions',oStyles,'Application') + Listbox('CountOptions',oStyles,'Objects');
			var bInitialize = (oStyles.options.length == nPredefined+2) ? true : false;
//alert('init |'+bInitialize+'|'+oStyles.options.length+'|'+(nPredefined+2)+'|');
			var bFound = false;
	//		var bFound = true;
			var S = XML.getElementsByTagName("style");
//alert('S.length |'+S.length+'|');
			for (var i=0; i<S.length; i++) {						// add all the styles currently installed to the last listbox
//alert('iterating |'+S[i].getAttribute('sName')+'|');
	//				bFound = true;							//   (re)set the variable value

//				if (document.getElementById('idObjects_ModuleMaker').selectedIndex > 1 && S[i].getAttribute('sName').substring(0,2) == 'on') {		// if an Object is selected -AND- the iterated returned action name starts with 'on', then...
					bFound = false;							//   (re)set the variable value
// UPDATED 2025/08/11 - now that the addoption is above this block of code
//					for (var j=2; j<nPredefined+2; j++) {				//   lets check if it's one of the pre-defined styles
					for (var j=2; j<oStyles.options.length; j++) {				//   lets check if it's one of the pre-defined styles
//alert('comparing |'+oStyles.options[j].value+'|'+S[i].getAttribute('sName').replace(/^\./, '')+'|');
						// if the <option value> matches with <XML sName> (non-custom styles) -and- we're still iterating the pre-defined styles  -OR-  the <option value> matches with <XML id> (custom styles) -and- we've iterated past the predefined styles, then...
// UPDATED 2025/08/11
//						if (oStyles.options[j].value == S[i].getAttribute('sName')) {
	//					if ((oStyles.options[j].value == S[i].getAttribute('sName') && bFound) || (oStyles.options[j].value == S[i].getAttribute('id') && (! bFound && j > nPredefined+1))) {
						if (oStyles.options[j].value == S[i].getAttribute('sName').replace(/^\./, '') && j < nPredefined+2 || (oStyles.options[j].value == S[i].getAttribute('id') && j > nPredefined+1)) {
//alert('UPDATING the class for |'+S[i].getAttribute('sName')+'|'+j+'|'+bFound+'|');
							if (S[i].getAttribute('sTag') == 'true')				// if there are css values for the iterated custom style, then set the class to assign, otherwise leave it blank
								{ Listbox('OptionClass',oStyles,'add','data',j,'index'); }
//alert('class value is now |'+oStyles.options[j].className+'|');
if (j < nPredefined+2) {
//alert('updating the <option value> for |'+S[i].getAttribute('sName')+'|');
							Listbox('ReplaceOption',oStyles,S[i].getAttribute('id'),oStyles.options[j].text,j,'index');	// replace the predefined javascript event <option value> with it's database row id
}
							bFound = true;
							break;
						}
					}
					if (bFound) { continue; }
//				}

				// if we've made it down here, then we need to add a custom function to the listbox
//				if (! Listbox('CheckOption',oStyles,S[i].getAttribute('sName'),'value'))
				if (bInitialize) {							// if we're initializing the page, that's the only time we need to add custom styles IN THIS FUNCTION
					var sClass = (S[i].getAttribute('sTag') == 'true') ? 'data' : '';				// if there are css values for the iterated custom style, then set the class to assign, otherwise leave it blank
//alert('ADDING a custom option |'+S[i].getAttribute('sName').replace(/^\./, '')+'|'+S[i].getAttribute('sTag')+'|'+sClass+'|');
 Listbox('AddOption',oStyles, S[i].getAttribute('id'), S[i].getAttribute('sName').replace(/^\./, ''), 'Custom',sClass);
				}
			}

			// adjust the rest of the form objects
			ModuleMaker('AdjustForm',null,oStyles,'sStyles_ModuleMaker','edited');

			// update the styles in the 'Interface' tab
			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects');
			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - loadstyles');
 ModuleMaker('RenderLayout'); }

			// if the user has selected an object, then load its styling
			if (document.getElementById('idObjects5_ModuleMaker').selectedIndex > 0) { ModuleMaker('SpecificStyle'); }
			break;




		// Clones Styles between Objects
		case "CloneStyles":		// clones all styles from one object to another				EXAMPLES
// LEFT OFF - move this into _Listbox? as CloneOptions
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the source object containing the styles to copy	'idStyles'
		   // arguments[3]		[string][object] the target object receiving the copy			'idStyles2'
		   // arguments[4]		[string] The label of the <optgroup> to process; accepts '*'		'Objects'		['*']
		   // arguments[5]		[boolean] whether the classes should be copied too			false			[true]
alert("DEPRECATED: use Listbox('CopyOptions')");
return false;
			var oSource = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			var oTarget = (typeof arguments[3] === "object") ? arguments[3] : document.getElementById(arguments[3]);
			var sOptgrp = (arguments.length < 5) ? '*' : arguments[4];
			var bRetain = (arguments.length < 6) ? true : arguments[5];
			var nOffset = (oSource.options[1].value == '+') ? 2 : 1;
			var nStart  = nOffset;
			var nCount  = 0;
			var sClass  = '';

			// copy the 'Application' values
			if (sOptgrp == 'Application' || sOptgrp == '*') {
				Listbox('RemoveOption',oTarget,'*','','Application');
				nCount = Listbox('CountOptions',oSource,'Application') + nOffset;
				for (let i=nStart; i<nCount; i++) {
					sClass = bRetain ? oSource.options[i].className : '';
					Listbox('AddOption',oTarget,oSource.options[i].value,oSource.options[i].text,'Application',sClass);
				}
			}

			// copy the 'Objects' values
			if (sOptgrp == 'Objects' || sOptgrp == '*') {
				Listbox('RemoveOption',oTarget,'*','','Objects');
				nStart = Listbox('CountOptions',oSource,'Application') + nOffset;
				nCount  = Listbox('CountOptions',oSource,'Application') + Listbox('CountOptions',oSource,'Objects') + nOffset;
				for (let i=nStart; i<nCount; i++) {
					sClass = bRetain ? oSource.options[i].className : '';
					// NOTE: we have to enable duplicates below since there are several 'Full Size' <option>'s
					Listbox('AddOption',oTarget,oSource.options[i].value,oSource.options[i].text,'Objects',sClass,false,true);
				}
			}

			// copy the 'Objects' values
			if (sOptgrp == 'Custom' || sOptgrp == '*') {
				Listbox('RemoveOption',oTarget,'*','','Custom');
				nStart = Listbox('CountOptions',oSource,'Application') + Listbox('CountOptions',oSource,'Objects') + nOffset;
				nCount  = Listbox('CountOptions',oSource);
				for (let i=nStart; i<nCount; i++) {
					sClass = bRetain ? oSource.options[i].className : '';
					Listbox('AddOption',oTarget,oSource.options[i].value,oSource.options[i].text,'Custom',sClass);
				}
			}
			break;




		// Load the Selected Style
		case "LoadStyle":		// loads the selected style						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this			['']
// RE-INSTATED 2025/07/22 - the below was moved into function above
if (1 == 0) {
			// enable the ability to add classes to objects if 'Objects' or greater is selected
			if (document.getElementById('idStyles_ModuleMaker').selectedIndex < (2 + Listbox('CountOptions','idStyles_ModuleMaker','Application'))) {
				document.getElementById('idObjects2_ModuleMaker').className += ' disabled';
				document.getElementById('idObjects2_ModuleMaker').disabled = true;
				document.getElementById('idStyling_ModuleMaker').className += ' disabled';
				document.getElementById('idStyling_ModuleMaker').disabled = true;
				document.getElementById('objStylingAdd_ModuleMaker').className += ' disabled';
				document.getElementById('objStylingAdd_ModuleMaker').disabled = true;
				document.getElementById('objStylingDel_ModuleMaker').className += ' disabled';
				document.getElementById('objStylingDel_ModuleMaker').disabled = true;
			} else {
				document.getElementById('idObjects2_ModuleMaker').className = document.getElementById('idObjects2_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idObjects2_ModuleMaker').disabled = false;
				document.getElementById('idStyling_ModuleMaker').className = document.getElementById('idStyling_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('idStyling_ModuleMaker').disabled = false;
				document.getElementById('objStylingAdd_ModuleMaker').className = document.getElementById('objStylingAdd_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objStylingAdd_ModuleMaker').disabled = false;
				document.getElementById('objStylingDel_ModuleMaker').className = document.getElementById('objStylingDel_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objStylingDel_ModuleMaker').disabled = false;
			}
			// enables the 'Save' button if 'New' or greater is selected; disables otherwise
			if (document.getElementById('idStyles_ModuleMaker').selectedIndex == 0) {
				document.getElementById('objStylesSave_ModuleMaker').className += ' disabled';
				document.getElementById('objStylesSave_ModuleMaker').disabled = true;
				document.getElementById('sCSS_ModuleMaker').value = '';
				document.getElementById('sCSS_ModuleMaker').className += ' disabled';
				document.getElementById('sCSS_ModuleMaker').disabled = true;
			} else {
				document.getElementById('objStylesSave_ModuleMaker').className = document.getElementById('objStylesSave_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('objStylesSave_ModuleMaker').disabled = false;
				document.getElementById('sCSS_ModuleMaker').className = document.getElementById('sCSS_ModuleMaker').className.replace(/ disabled/g, '');
				document.getElementById('sCSS_ModuleMaker').disabled = false;
			}
			// enables the ability to add code if a style is selected
//			if (document.getElementById('idStyles_ModuleMaker').selectedIndex < 2) {
//				document.getElementById('sCSS_ModuleMaker').value = '';
//				document.getElementById('sCSS_ModuleMaker').className += ' disabled';
//				document.getElementById('sCSS_ModuleMaker').disabled = true;
//			} else {
//				document.getElementById('sCSS_ModuleMaker').className = document.getElementById('sCSS_ModuleMaker').className.replace(/ disabled/g, '');
//				document.getElementById('sCSS_ModuleMaker').disabled = false;
//			}
}

			var oStyles = document.getElementById('idStyles_ModuleMaker');
			var oCreate = document.getElementById('sStyles_ModuleMaker');

//			if (sIndex == '') {
				// toggle the 'Create Module' inputs depending on the Modules selection
				oCreate.style.marginTop = '-446px';				// NOTE: this also moves the 'Save' icon up with it
				oCreate.parentNode.getElementsByClassName('edit')[0].style.marginTop = '-447px';

				oCreate.value = '';
				oCreate.style.display = (oStyles.selectedIndex == 1) ? 'block' : 'none';
				if (oStyles.selectedIndex < (2 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects'))) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'none';
					if (oStyles.selectedIndex == 0) {
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
					} else if (oStyles.selectedIndex == 1) {
						//oCreate.parentNode.getElementsByClassName('save')[0].style.marginTop = '-447px';		// -26
						oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'block';
					}
				} else if (oStyles.selectedIndex > (1 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects'))) {
					oCreate.parentNode.getElementsByClassName('delete')[0].style.display = 'none';
					oCreate.parentNode.getElementsByClassName('edit')[0].style.display = 'block';
					oCreate.parentNode.getElementsByClassName('save')[0].style.display = 'none';
				}
//			}










			// do NOT process this function if 'Select...' or 'New' was selected from the list
			// WARNING: we can NOT do a (oStyles.selectedIndex < 2) below since a -1 value still needs to be processed (which is an object specific load)
			if (oStyles.selectedIndex == 0 || oStyles.selectedIndex == 1 || isNaN(oStyles.value)) {
//alert('NOT loading style since index < 2 || isNaN');
if (isNaN(oStyles.value)) { document.getElementById('sCSS_ModuleMaker').value = ''; }
oCreate.focus();
return false; }
//alert('loading actions; arguments count |'+arguments.length+'|');

// REMOVED 2025/08/06
//			if (oStyles.value == '') {
//alert('exiting due to OBJECT SPECIFIC being selected');
//				Project(_sProjectUI,'warn',"Make sure you select the applicable object from the list before saving.");
//				document.getElementById('sCSS_ModuleMaker').value = '';					// erase any css code for an unsaved OBJECT SPECIFIC code
////				document.getElementById('objStylesSave_ModuleMaker').className += ' disabled';		// disable the 'Save' button so that 
////				document.getElementById('objStylesSave_ModuleMaker').disabled = true;
//				return false;
////			} else if (oStyles.value == '') {
//			}

			// default value assignments
			if (arguments.length < 2) { arguments[1] = ''; }
			if (arguments.length < 3) { arguments[2] = ''; }

// UPDATED 2025/08/06
//			var bSpecific = (oStyles.options[oStyles.selectedIndex].text == 'OBJECT SPECIFIC') ? 1 : 0;	// if we're dealing with this special option, then indicate that
			var sTable = oStyles.disabled ? 'Objects' : 'Styles';				// indicate which table the 'id' belongs to
			var id = oStyles.disabled ? document.getElementById('idObjects5_ModuleMaker').value : oStyles.value;
			var bCustom = (oStyles.selectedIndex > (1 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects'))) ? true : false;	// whether we're editing a custom style (since it uses the 'Theming' db id, which is different than the other values in the listbox)

// UPDATED 2025/06/19
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

//alert('loading the style');
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=style&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idStyles_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=load&T=style&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idStyles_ModuleMaker').value,'','','','','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/08/06
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idStyles_ModuleMaker').value+'&bSpecific='+bSpecific,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sTable='+sTable+'&bCustom='+bCustom+'&nTheme='+document.getElementById('idThemes_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadStyle":		// success!
			var S = XML.getElementsByTagName("style").item(0);
			if (S.firstChild) { document.getElementById('sCSS_ModuleMaker').value = S.firstChild.data; }
			else { document.getElementById('sCSS_ModuleMaker').value = ''; }
			break;




		// Save the Selected Style
		case "SaveStyle":		// saves the style for the selected item				EXAMPLES
// LEFT OFF - move all the "determination" code into JS so PHP can just be for execution
//		so for example, we would set the sAction='+'/'u', sStyle='+'/'u', sName={custom style name, sStyles_ModuleMaker, unsaved style, etc}, etc here, and just pass that info into PHP (so that logic can be removed from the backend) and it would know to create an Action, Style, what name to use, etc
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
			var oStyles = document.getElementById('idStyles_ModuleMaker');
			var oObjects = document.getElementById('idObjects5_ModuleMaker');
			var oCreate = document.getElementById('sStyles_ModuleMaker');
			var bValidateStyle = false;

			// perform some safety checks
//			if (oStyles.selectedIndex == 0) {
			if (oStyles.selectedIndex == 0 && oObjects.selectedIndex == 0) {
				Project(_sProjectUI,'fail',"You must select a style or field before updating its code.");
				return false;
			}
			if (oCreate.style.display == 'block' && oCreate.value == '') {
				Project(_sProjectUI,'fail',"You must enter a style name before continuing.");
				return false;
			}
			if (document.getElementById('sCSS_ModuleMaker').value == '') {
				Project(_sProjectUI,'fail',"You must enter CSS code before creating a style.");
				return false;
			}
			// NOTE: we have to check in both html and the database since both locations will have the complete list of style names (seeing as how the html side may have DB row ID's for the <option> value for saved styles)
			if (document.getElementById('idStyles_ModuleMaker').selectedIndex == 1 && Listbox('CheckOption','idStyles_ModuleMaker',document.getElementById('sStyles_ModuleMaker').value,'value')) {
				Project(_sProjectUI,'fail',"A style with that name already exists.");
				return false;
			}
//alert('checking for spaces |'+document.getElementById('idStyles_ModuleMaker').value+'|'+document.getElementById('idStyles_ModuleMaker').value.indexOf(' ')+'|');
			if (document.getElementById('idStyles_ModuleMaker').value.indexOf(' ') == -1) {			// for any none-default value with a space (e.g. Tabs ul li), make sure that any custom style abides by the allowed characters
//alert('we need to validate the style name!');
				bValidateStyle = true;
				if (! Security('Validate','sStyles_ModuleMaker','a-zA-Z0-9','Style Name')) { return false; }
			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/08/06
//			var id = (oStyles.value == '+') ? '%2B' : escape(oStyles.value);	// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error
//			var bSpecific = (oStyles.options[oStyles.selectedIndex].text == 'OBJECT SPECIFIC') ? 1 : 0;	// if we're dealing with this special option, then indicate that
			var sTable = oStyles.disabled ? 'Objects' : 'Styles';				// indicate which table the 'id' belongs to
// LEFT OFF - mirror the other 'id' assignments like this throughout
			var id = oStyles.disabled ? oObjects.value : oStyles.value;
			    id = (id == '+') ? '%2B' : id;						// NOTE: we have to take this step because PHP can convert '+' to ' ' causing an error

			var bCustom = (oStyles.selectedIndex == 1 || oStyles.selectedIndex > (1 + Listbox('CountOptions','idStyles_ModuleMaker','Application') + Listbox('CountOptions','idStyles_ModuleMaker','Objects'))) ? true : false;	// whether we're editing a custom style (since it uses the 'Theming' db id, which is different than the other values in the listbox)
// UPDATED 2025/08/26
//			var sName = (oCreate.style.display == 'block') ? oCreate.value : oStyles.options[oStyles.selectedIndex].text;
			if (oCreate.style.display == 'block') { var sName = oCreate.value; }
// UPDATED 2025/09/02 - we need to pass the option value to get the proper css name (e.g. checkboxlabel [value] vs label [text])
//			else if (! oStyles.disabled) { var sName = oStyles.options[oStyles.selectedIndex].text; }
			else if (! oStyles.disabled) { var sName = oStyles.value; }
			else if (oStyles.disabled) { var sName = oObjects.options[oObjects.selectedIndex].text; }
// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=style&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+id,'formDesign_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=save&T=style&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+id+'&bSpecific='+bSpecific,'formDesign_ModuleMaker','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/08/06
//			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&bSpecific='+bSpecific,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formDesign_ModuleMaker');
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+id+'&sTable='+sTable+'&sName='+escape(sName)+'&bCustom='+bCustom+'&bValidateStyle='+bValidateStyle,oClicked,function(){ModuleMaker('s_'+sAction,Callback);},null,null,null,'formThemes_ModuleMaker');
			break;
		case "s_SaveStyle":
			var oStyles = document.getElementById('idStyles_ModuleMaker');

			// send a notification to the user
			Project(_sProjectUI,'succ');

// UPDATED 2025/08/14
//			if (DATA.hasOwnProperty("id")) {						// if this is a CREATION event, then...
			if (DATA.hasOwnProperty("id") && oStyles.selectedIndex == 1) {			// if this is a CREATION event (via a 'New...' selection), then...
//alert('SS - top');
				var nPredefined = 2 + Listbox('CountOptions',oStyles,'Application') + Listbox('CountOptions',oStyles,'Objects') + 1;	// NOTE: the trailing '+1' is for the 'OBJECT SPECIFIC' custom option
				if (oStyles.selectedIndex > 1 && oStyles.selectedIndex < nPredefined) {	//    if the user selected a pre-defined CSS style (e.g. html), then...
//alert('updating a predefined css style');
					Listbox('ReplaceOption',oStyles,DATA['id'],oStyles.options[oStyles.selectedIndex].text);	//       replace the pre-defined CSS style <option value> with it's database row id
					Listbox('OptionClass',oStyles,'add','data');			//       add the 'data' class so the user knows this has a saved value
				} else {								//    otherwise we need to add a custom function
//alert('adding a new custom css style');
					// add the new style to the listbox and select it
					Listbox('AddOption',oStyles, DATA['id'], document.getElementById('sStyles_ModuleMaker').value, 'Custom', '', true);
// REMOVED 2025/09/13 - this is handled via the 'edited' call below
//					document.getElementById('sStyles_ModuleMaker').value = '';
//					document.getElementById('sStyles_ModuleMaker').style.display = 'none';
				}
			} else {									// otherwise this is a CREATION/UPDATE event, so...
//alert('SS - btm');
				// replace the old value with the new one
				if (document.getElementById('sStyles_ModuleMaker').style.display != 'none')		// if we're renaming a custom style, then...
					{
//alert('renaming');
 Listbox('ReplaceOption',oStyles,oStyles.value,document.getElementById('sStyles_ModuleMaker').value); }
// UPDATED 2025/08/14
//				else if (oStyles.disabled == false)
				else if (oStyles.disabled == false && DATA.hasOwnProperty("id"))			// if we are saving code for an EXISTING custom style in a different theme where it's UNSAVED
					{
//alert('creating a record for another theme for an existing style');
// UPDATED 2025/08/14
// Listbox('ReplaceOption',oStyles,oStyles.value,oStyles.options[oStyles.selectedIndex].text);
 Listbox('ReplaceOption',oStyles,DATA['id'],oStyles.options[oStyles.selectedIndex].text);
					Listbox('OptionClass',oStyles,'add','data');			//       add the 'data' class so the user knows this has a saved value
 }
// REMOVED 2025/09/13 - this is handled via the 'edited' call below
//				document.getElementById('sStyles_ModuleMaker').value = '';
//				document.getElementById('sStyles_ModuleMaker').style.display = 'none';
			}

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render - savestyle');
 ModuleMaker('RenderLayout'); }

			// update the styling
// UPDATED 2025/08/07
//			ModuleMaker('CloneStyles',null,'idStyles_ModuleMaker','idStyles3_ModuleMaker','*',true);
// UPDATED 2025/08/25
//			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','',2,1);
// UPDATED 2025/08/29
//			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects',2,1);
//			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom',0,'*');
			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects');
			Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom');

			// adjust the rest of the form objects
			ModuleMaker('AdjustForm',null,'idStyles_ModuleMaker','sStyles_ModuleMaker','edited');

			// reset the (form) objects
			if (DATA.hasOwnProperty("id")) { delete DATA['id']; }		// to prevent contamination between calls
			break;




		// "Delete" the Selected Style
		case "DisableStyle":		// "delete" the selected style						EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
		   // arguments[2]		[string][object] the object that was clicked (to disable it)		this
// REMOVED 2026/08/27 - this is no longer applicable
//			if (document.getElementById('idStyling_ModuleMaker').selectedIndex == -1) {
//				Project(_sProjectUI,'fail',"You must select a style before it can be deleted from the object.");
//				return false;
//			}

// UPDATED 2025/09/17
//			var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]);
			if (arguments[2] == '') { var oClicked = ''; }	// if there's no object to disable...
			else { var oClicked = (typeof arguments[2] === "object") ? arguments[2] : document.getElementById(arguments[2]); }	// otherwise assign a value to the variable

// UPDATED 2025/05/14
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=style&sUsername='+getCookie('sUsername')+'&sSessionID='+escape(getCookie('sSessionID'))+'&id='+document.getElementById('idStyling_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
// UPDATED 2025/07/15
//			ajax(_oModuleMaker,4,'post',_sUriProject+"code/ModuleMaker.php",'A=disable&T=style&sUsername='+Cookie('Obtain','sUsername')+'&sSessionID='+escape(Cookie('Obtain','sSessionID'))+'&id='+document.getElementById('idStyling_ModuleMaker').value,'','',oClicked,'','',function(){ModuleMaker('s_'+sAction,Callback);},function(){ModuleMaker('fail',Callback,'notice');},function(){ModuleMaker('busy',Callback);},function(){ModuleMaker('timeout',Callback);},function(){ModuleMaker('inactive',Callback,'notice');});
			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+document.getElementById('idStyles_ModuleMaker').value,oClicked,function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_DisableStyle":		// success!
			// send a notification to the user
			Project(_sProjectUI,'succ');

			Listbox('RemoveOption','idStyles_ModuleMaker');
			document.getElementById('idStyles_ModuleMaker').selectedIndex = 0;

			// update the 'Restore' tab
			ModuleMaker('LoadRestore');

			// adjust the rest of the form objects
			ModuleMaker('AdjustForm',null,'idStyles_ModuleMaker','sStyles_ModuleMaker','edited');

			// update the rendering
			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
				{
alert('updating the render 2');
 ModuleMaker('RenderLayout'); }
			break;




		// Enter an Object Specific Style
		case "SpecificStyle":		// adjusts the form for an Object Specific Style			EXAMPLES
			// en/disable the associated objects
			var bDisabled = (document.getElementById('idObjects5_ModuleMaker').selectedIndex == 0) ? false : true;
			var sObjects = new Array('idStyles_ModuleMaker');

			for (let i=0; i<sObjects.length; i++) {								// performs the actual en/disabling of the objects listed above
				let oAdjust = document.getElementById(sObjects[i]);
				oAdjust.disabled = bDisabled;
				oAdjust.className = bDisabled ? oAdjust.className+' disabled' : oAdjust.className.replace(/ disabled/g, '');
			}

			// clear the form
			document.getElementById('sCSS_ModuleMaker').value = '';
			document.getElementById('idStyles_ModuleMaker').selectedIndex = -1;

			if (bDisabled) { ModuleMaker('LoadStyle'); }					// load the OBJECT SPECIFIC style if an object was selected in the list
			break;










		// --- RESTORE TAB ---


		// Load the Restorable Items
		case "LoadRestore":		// loads all the "deleted" items that can be restored			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			var oRestore = document.getElementById('oRestoreList_ModuleMaker');

			// reset/clear this listbox back to defaults
			oRestore.selectedIndex = -1;
			Listbox('RemoveOption',oRestore,'*','','Modules');
			Listbox('RemoveOption',oRestore,'*','','Tabs');
			Listbox('RemoveOption',oRestore,'*','','Groups');
			Listbox('RemoveOption',oRestore,'*','','Fields');
			Listbox('RemoveOption',oRestore,'*','','Languages');
			Listbox('RemoveOption',oRestore,'*','','Actions');
			Listbox('RemoveOption',oRestore,'*','','Parameters');
			Listbox('RemoveOption',oRestore,'*','','Operations');
			Listbox('RemoveOption',oRestore,'*','','Styling');
			Listbox('RemoveOption',oRestore,'*','','Layout');
			Listbox('RemoveOption',oRestore,'*','','Themes');
			Listbox('RemoveOption',oRestore,'*','','Styles');

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID)','oRestoreList_ModuleMaker',function(){ModuleMaker('s_'+sAction,Callback);});
			break;
		case "s_LoadRestore":		// success!
			var I = XML.getElementsByTagName("item");
			for (i=0; i<I.length; i++) {
				switch(I[i].getAttribute('sOptgroup')) {
					case "Modules":
					case "Tabs":
					case "Groups":
					case "Fields":
					case "Themes":
						Listbox('AddOption','oRestoreList_ModuleMaker', I[i].getAttribute('id'), I[i].getAttribute('sName'), I[i].getAttribute('sOptgroup'));
						break;
					case "Styles":
						Listbox('AddOption','oRestoreList_ModuleMaker', I[i].getAttribute('id'), I[i].getAttribute('sName').replace(/^\./, ''), I[i].getAttribute('sOptgroup'));
						break;
					case "Languages":
					case "Actions":
					case "Parameters":
					case "Styling":
					case "Layout":
						Listbox('AddOption','oRestoreList_ModuleMaker', I[i].getAttribute('id'), I[i].getAttribute('sName')+' ('+I[i].getAttribute('sTag')+')', I[i].getAttribute('sOptgroup'));
						break;
					case "Operations":
						Listbox('AddOption','oRestoreList_ModuleMaker', I[i].getAttribute('id'), I[i].getAttribute('sName')+' - '+I[i].getAttribute('sTag'), I[i].getAttribute('sOptgroup'));
						break;
				}

				// update the rendering
//				if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
//					{
//alert('updating the render 4');
// ModuleMaker('RenderLayout'); }
			}
			break;




		// Restore a Selected Item
		case "ItemRestore":		// restores a selected item back into the system			EXAMPLES
		   // Callback			[string][function] a callback function for a successful operation	function(){alert 'hello world';}
			if (document.getElementById('oRestoreList_ModuleMaker').selectedIndex == -1) {
				Project(_sProjectUI,'fail',"You must select an item before it can be restored in the system.");
				return false;
			}
			if (! confirm("Restoring an item will refresh various parts of the\nmodule that will be lost if it's not saved.\n\nDo you want to continue restoring your selection?")) {
				Project(_sProjectUI,'info',"The restoration has been cancelled.");
				return 0;
			}

			var oRestore = document.getElementById('oRestoreList_ModuleMaker');
			var sType = (oRestore.options[oRestore.selectedIndex].parentNode.label == 'Fields') ? 'Objects' : oRestore.options[oRestore.selectedIndex].parentNode.label;

			Ajax('Call',_oModuleMaker,_sUriProject+"code/ModuleMaker.php",'!'+AT[0]+'!,>'+AT[1]+'<,(sUsername),(sSessionID),&id='+oRestore.value+'&sType='+sType,'objRestore_ModuleMaker',function(){ModuleMaker('s_'+sAction,Callback,sType);});
			break;
		case "s_ItemRestore":		// success!
		   // Callback			[string][function] a callback function for a successful operation
		   // sType			[string] the type of object that was restored
			var sType = arguments[2];

			// send a notification to the user
			Project(_sProjectUI,'succ');

			// remove the restored selection from the list
			Listbox('RemoveOption','oRestoreList_ModuleMaker');

			// refresh the necessary parts of the module related to the restored item
			switch(sType) {
				case "Modules":
					ModuleMaker('LoadModules',function(){
						ModuleMaker('LoadTabs',null,'idTabs_ModuleMaker');
						Listbox('CopyOptions','idModules_ModuleMaker','idModules3_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs3_ModuleMaker','3');");
						Listbox('CopyOptions','idModules_ModuleMaker','idModules4_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs4_ModuleMaker','4');");
						Listbox('CopyOptions','idModules_ModuleMaker','idModules5_ModuleMaker','',2,1,true,"ModuleMaker('LoadTabs',null,'idTabs5_ModuleMaker','5');");
						ModuleMaker('LoadModules',function(){
							ModuleMaker('LoadActions2','','2');
						},'','2','Saved');
					},'idModules_ModuleMaker');
					break;
				case "Tabs":
					// restore the main Tabs
					if (document.getElementById('idModules_ModuleMaker').value == DATA['id']) { ModuleMaker('LoadTabs',null,'idTabs_ModuleMaker'); }
					// restore the supplemental Tabs throughout the module
					for (var i=5; i>2; i--) {					// NOTE: we have to reverse the order since the 4th set relies on the 3rd set and was causing a "style.disabled" problem
						if (document.getElementById('idModules'+i+'_ModuleMaker').value == DATA['id'])	// if the iterated supplemental Tabs associated Module value matches the Tabs parent, then we need to reload it
							{ ModuleMaker('LoadTabs',null,'',i.toString()); }
					}
					break;
				case "Groups":
					if (document.getElementById('idTabs_ModuleMaker').value == DATA['id']) { ModuleMaker('LoadGroups',null,'idGroups_ModuleMaker'); }
					for (var i=5; i>2; i--) {
						if (document.getElementById('idTabs'+i+'_ModuleMaker').value == DATA['id'])
							{ ModuleMaker('LoadGroups',null,'',i.toString()); }
					}
// VER2 - call the below functions with a better conditionality if the restored Group is on the Layout
//					if (! Listbox('CheckOption','idLayout_ModuleMaker',DATA['sTag'])) {
					if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0) {
alert('updating the render - itemrestore');
						ModuleMaker('LoadLayout');
						ModuleMaker('RenderLayout');
					}
					break;
				case "Objects":								// NOTE: this has been renamed from 'Fields' to 'Objects' in ItemRestore above
					if (document.getElementById('idGroups_ModuleMaker').value == DATA['id']) { ModuleMaker('LoadObjects','','idObjects_ModuleMaker',''); }
					for (var i=5; i>2; i--) {					// NOTE: we have to reverse the order since the 4th set relies on the 3rd set and was causing a "style.disabled" problem
						if (i == 4) { continue; }				// there isn't a idObjects4, so skip it
						if (document.getElementById('idGroups'+i+'_ModuleMaker').value == DATA['id'])
							{ ModuleMaker('LoadObjects',null,'',i.toString()); }
					}
					// reload the rendering if the deleted group is in the group listing for the rendering
					if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - itemrestore');
						ModuleMaker('LoadLayout');
						ModuleMaker('RenderLayout');
					}
					break;
				case "Languages":
					if (document.getElementById('idObjects_ModuleMaker').value == DATA['id'])
						{ Listbox('OptionClass','sLanguage_ModuleMaker','add','data',DATA['sTag'],'value'); }
					// reload the rendering if the deleted group is in the group listing for the rendering
					if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - itemrestore');
						ModuleMaker('RenderLayout');
					}
					break;
				case "Actions":
					// refresh the main Actions if only a Module is selected (e.g. Custom Action)
					if (DATA['sTag'] == 'Modules' && document.getElementById('idModules_ModuleMaker').value == DATA['id'] && document.getElementById('idTabs_ModuleMaker').selectedIndex == 0)
						{ ModuleMaker('LoadActions'); }
					// refresh the main Actions if a Javascript event as selected
					else if (DATA['sTag'] == 'Objects' && document.getElementById('idObjects_ModuleMaker').value == DATA['id'])
						{ ModuleMaker('LoadActions'); }
					// refresh the Operations Actions if the Module matches the parent of the restored Action	
					if (DATA['sTag'] == 'Modules' && document.getElementById('idModules2_ModuleMaker').value == DATA['id'])
						{ ModuleMaker('LoadActions2','','2'); }
// VER2 - this needs to only apply to javascript event actions since module/library actions aren't in the render
					// reload the rendering if the deleted group is in the group listing for the rendering
					if (Listbox('CheckOption','idLayout_ModuleMaker',document.getElementById('idGroups_ModuleMaker').options[document.getElementById('idGroups_ModuleMaker').selectedIndex].text,'text')) {
alert('updating the render - itemrestore');
						ModuleMaker('RenderLayout');
					}
					break;
				case "Parameters":
					if (document.getElementById('idActions_ModuleMaker').value == DATA['id'])
						{ ModuleMaker('LoadParameters'); }
				case "Operations":
					if (document.getElementById('idActions_ModuleMaker').value == DATA['id'])
						{ ModuleMaker('LoadOperations'); }
				case "Styling":
					if (document.getElementById('idObjects3_ModuleMaker').value == DATA['id'])
						{ ModuleMaker('LoadStyling'); }
				case "Layout":
					if (document.getElementById('idTabs3_ModuleMaker').value == DATA['id']) {
						ModuleMaker('LoadLayout');
alert('updating the render - itemrestore');
						ModuleMaker('RenderLayout');
					}
				case "Themes":
					ModuleMaker('LoadThemes',function(){
						ModuleMaker('LoadStyles',function(){
// REMOVED 2025/08/29 - these are now part of LoadStyles
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects',2,1);
//							Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom',0,'*');
						},'idStyles_ModuleMaker','');
					});
					break;
				case "Styles":
//alert('pre2: ' + document.getElementById('ogCustom_ModuleMaker').innerHTML);
//					document.getElementById('ogCustom_ModuleMaker').innerHTML = '';			// this will trigger the reloading the of the custom css styles
Listbox('RemoveOption','idStyles_ModuleMaker','*','','Custom');			// this will trigger the reloading the of the custom css styles
//alert('post2: ' + document.getElementById('ogCustom_ModuleMaker').innerHTML);
					ModuleMaker('LoadStyles',function(){
// REMOVED 2025/08/29 - these are now part of LoadStyles
//						Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Objects',2,1);
//						Listbox('CopyOptions','idStyles_ModuleMaker','idStyles3_ModuleMaker','Custom',0,'*');
					},'idStyles_ModuleMaker','');
					break;
			}

			// update the rendering
//			if (document.getElementById('idTabs3_ModuleMaker').selectedIndex > 0)
//				{
//alert('updating the render 5');
// ModuleMaker('RenderLayout'); }

			// to prevent contamination between calls
			delete DATA['id'];
			delete DATA['sTag'];
			break;










		default:
			Project('Popup','fail',"ERROR: ModuleMaker('"+sAction+"') is not a valid action for the function API.");
			return false;
	}


	// Perform any passed callback
	if (sAction.substring(0,2) == 's_') {								// only execute these lines if a 'success' return has been made
		if (typeof(Callback) === 'function') { Callback(); }					// using this line, the value can be passed as: whatever('...') -OR- function(){alert('hello world')}
		else if (typeof(Callback) === 'string') { eval(Callback); }				// using this line, the value can be passed as: "alert('hello world');"
	}
}

