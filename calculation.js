
let inputGender = document.getElementById("gender");
let inputHeight = document.getElementById("height");
let inputWeight = document.getElementById("weight");
let inputAge = document.getElementById("age");
let inputLevel = document.getElementById("exercise - leve");
let inputSelection = document.getElementById("selection");
let inputFt = document.getElementById("ft");


function calculate()
{
    if(inputGender == "male")
        {
            let bmr = bmrForMale(inputHeight, inputWeight, inputAge);
        }
        else
        {
            let bmr = bmrForFemale(inputHeight, inputWeight, inputAge);
        }
        
    let kcal = calculateTdee(bmr);
    let estimatedCaloriesConsumed = kcal;
    let estimatedCaloriesBurned = caloriesBurned(kcal, inputSelection); 
    

}

function bmrForMale(inputHeight, inputWeight, inputAge) 
{
    (13.397 * inputWeight) + (4.799 * inputHeight) - (5.677 * inputAge) + 88.362
}

function bmrForFemale(inputHeight, inputWeight, inputAge) 
{
    (9.247 * inputWeight) + (3.098 * inputHeight) - (4.330 * inputAge) + 447.593;
}

function calculateTdee(bmr, inputLevel) {
    bmr * inputLevel;
}

function calculateFt(ft){
    ft * 30.48;
}

function caloriesBurned(kcal, inputSelection){
    if(inputSelection = "loose")
    {
        kcal - 300;
    }
    else if(inputSelection = "keep")
    {
        kcal;
    }

    else
    {
        kcal + 300;
    }
        
}




