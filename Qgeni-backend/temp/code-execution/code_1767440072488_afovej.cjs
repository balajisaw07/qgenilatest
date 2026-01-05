var twoSum = function (nums, target) {

    // for(let i =0 ; i<nums.length;i++){
    //     for(let j =i+1 ; j<nums.length;j++){
    //          let sum = nums[i]+nums[j]
    //         if(sum ==target){
    //             return [i,j]
    //         }
    //     }
    // }


    // let i = 0
    // let j = nums.length - 1

    // nums.sort((a, b) => a - b)

    // while (i < j) {

    //     let sum = nums[i] + nums[j]
    //     if (sum == target) {
    //         return [i, j]

    //     } else if (sum > target) {
    //         j--
    //     } else {
    //         i++
    //     }
    // }


let map = new Map()
for(let i =0 ; i<nums.length;i++){
    second = target-nums[i]
    if(map.has(second)){
        return [map.get(second),i]
    }else{
        map.set(nums[i],i)
    }
}


};
