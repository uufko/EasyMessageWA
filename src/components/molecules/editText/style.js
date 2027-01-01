import { StyleSheet } from "react-native";
import { UserDevice } from "../../metarials/userDevice";
import { Colors } from "../../metarials/colors";

export const Style = StyleSheet.create({
    viewStyle:{
        position:"absolute", 
        height:UserDevice.deviceHeight,
        //backgroundColor:theme == false ? Colors.lightBackColor:Colors.backColor, 
        
        justifyContent:"flex-start",
        alignItems:"center"
    },
    textInputStyle:{
         height:UserDevice.deviceHeight*.63,
         width:UserDevice.deviceWidht*.9,
         fontFamily:"bont", 
                        //color: theme == false ? Colors.lightTextColor : Colors.textColor,
         fontSize:UserDevice.deviceHeight*.02,
         //backgroundColor:"green"
    }
})