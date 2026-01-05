var twoSum = function(nums, target) {
let map = new Map() 
    for(let i =0 ;i<nums.length;i++){
        let compliment=target-nums[i]
        if(map.has(compliment)){
          return [map.get(compliment), i];
        }
        map.set(nums[i],i)
    }
};

// Wrapper code to execute the function
const nums = [3,2,4];
const target = 6;
const result = twoSum(nums, target);
console.log(JSON.stringify(result));
