const INITIAL_WORD_DATA = `
able|Having the power or skill to do something
absent|Not present in a place
accept|To receive or agree to something
accident|An unexpected event that may cause harm
accomplish|To complete something successfully
accurate|Correct and exact
achieve|To succeed in doing something through effort
active|Moving or doing something; energetic
adapt|To change to fit new conditions
admire|To respect or approve of someone or something
advance|To move forward or make progress
adventure|An exciting or unusual experience
advice|An opinion about what someone should do
afford|To have enough money for something
although|In spite of the fact that
amaze|To surprise someone greatly
ancient|Very old; belonging to a distant past
announce|To make something known publicly
anxious|Worried or nervous about something
apologize|To say that you are sorry
appear|To become visible or seem to be
appreciate|To understand the value or importance of something
approach|To come near to something
arrange|To put things in a planned order
article|A piece of writing in a newspaper or magazine
artificial|Made by people rather than by nature
attempt|To try to do something
attention|Careful notice or thought
available|Ready for use or easy to get
balance|A steady position in which things are equal
beautiful|Pleasing to see or hear
beginning|The first part of something
behavior|The way a person or animal acts
believe|To accept something as true
beneath|In or to a lower place than something
benefit|Something that helps or is useful
borrow|To take and use something with permission, then return it
boundary|A line or limit that marks an edge
brilliant|Very intelligent or very bright
capable|Able to do something well
careful|Giving attention to avoid harm or mistakes
celebrate|To honor a happy event with an activity
century|A period of one hundred years
challenge|A difficult task that tests skill or strength
character|The qualities that make a person who they are
choice|The act of selecting from different options
climate|The usual weather conditions of a place
collect|To bring things together in a group
comfortable|Giving a pleasant feeling of ease
community|A group of people living in the same area
compare|To examine things to see their similarities or differences
compete|To try to win against others
complete|Finished or having all needed parts
concentrate|To focus your attention on one thing
condition|The state that someone or something is in
confidence|A belief in yourself or your abilities
confuse|To make someone unable to think clearly
connect|To join things together
consider|To think carefully about something
continue|To keep going without stopping
convenient|Easy to use and not causing difficulty
courage|The ability to face danger or difficulty
curious|Eager to know or learn something
decide|To make a choice after thinking
decrease|To become smaller or less
delicious|Having a very pleasant taste
describe|To say what someone or something is like
determine|To find out or decide something
develop|To grow or become more advanced
difficult|Not easy to do or understand
direction|The way in which someone or something moves
discover|To find something for the first time
distance|The amount of space between two places
divide|To separate into parts
eager|Very interested and excited to do something
education|The process of learning and teaching
effort|Physical or mental energy used to do something
encourage|To give someone support or confidence
energy|The power to be active or do work
enormous|Very large in size or amount
enough|As much as is needed
environment|The surroundings in which people or animals live
especially|More than usually or particularly
evidence|Facts or signs that show something is true
excellent|Extremely good
exercise|Activity done to improve fitness
experience|Knowledge or skill gained by doing something
explain|To make an idea clear and easy to understand
explore|To travel through or examine a place
expression|A way of showing a thought or feeling
familiar|Well known from having seen or experienced it before
favorite|Liked better than others
fortunate|Having good luck
frequent|Happening often
generous|Willing to give or share more than expected
gentle|Kind, calm, and not rough
government|The people who make and carry out laws
grateful|Feeling thankful
guarantee|A promise that something will happen or be correct
habit|Something done regularly, often without thinking
healthy|In good physical condition
honest|Truthful and not likely to steal or cheat
imagine|To form a picture or idea in your mind
immediately|At once; without waiting
important|Having great value or meaning
improve|To make or become better
include|To contain as part of a whole
increase|To become larger in amount or number
independent|Not needing help or control from others
injury|Physical harm to a body
instruct|To teach someone how to do something
interest|A desire to learn more about something
journey|Travel from one place to another
knowledge|Information and understanding gained through learning
language|A system of words used for communication
laughter|The sound of being amused
measure|To find the size, amount, or degree of something
message|Information sent from one person to another
necessary|Needed or required
neighbor|A person living near your home
observe|To watch or notice carefully
opinion|A personal belief or view
ordinary|Normal or usual
organize|To arrange things in a clear or useful way
patient|Able to wait without becoming upset
peaceful|Calm and without fighting or noise
perform|To do an action or activity, often for an audience
perhaps|Possibly, but not certainly
permission|Approval to do something
persuade|To cause someone to agree by giving good reasons
popular|Liked or enjoyed by many people
position|The place where something is
possible|Able to happen or be done
predict|To say what you think will happen in the future
prepare|To get ready for something
present|In a place at a particular time; now
protect|To keep someone or something safe
purpose|The reason why something is done
quality|How good or bad something is
question|Something asked to get information
quiet|Making little or no noise
receive|To get something that is sent or given
recently|Not long ago
remember|To keep something in your mind
repair|To fix something that is broken
represent|To stand for or speak for someone or something
require|To need something
respect|A feeling of admiration for someone
responsible|Having a duty to care for something
result|Something that happens because of an action
`;

window.INITIAL_WORDS = INITIAL_WORD_DATA.trim().split("\n").map((line) => {
  const [word, meaning] = line.split("|");
  return { word, meaning, list: "Starter collection" };
});
