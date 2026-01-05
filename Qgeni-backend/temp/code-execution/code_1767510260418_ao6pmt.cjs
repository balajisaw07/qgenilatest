let nums = [3,2,4]
let  target = 6
      let map = new Map() 
     for(let i =0 ;i<nums.length;i++){
         let compliment=target-nums[i]
         if(map.has(compliment)){
            return console.log( [map.get(compliment),i])
         }
        map.set(nums[i],i)
    }
};