import { Text, View } from "react-native"
import { Style } from "./style"
import { useSelector } from "react-redux"
import { UserDevice } from "../../metarials/userDevice"

export const UText =({text,height,width})=>{
    const {theme} = useSelector((state)=>state.counter)
    return(
        <View style={[Style.viewStyle,{height:height,width:width}]}>
            <Text style={theme == true ? Style.textStyle: Style.lightTextStyle}>{text}</Text>
        </View>
    )
}