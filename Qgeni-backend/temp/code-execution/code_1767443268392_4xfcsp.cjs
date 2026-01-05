function solve(nums target) {
let map = new Map()
for(let i =0 ; i<nums.length;i++){
    second = target-nums[i]
    if(map.has(second)){
        return [map.get(second),i]
    }else{
        map.set(nums[i],i)
    }
}
  
}
solve(nums,target )


